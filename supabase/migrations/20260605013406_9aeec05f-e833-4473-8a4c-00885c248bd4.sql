
-- ============ ENUMS ============
CREATE TYPE public.app_role AS ENUM ('admin', 'user');
CREATE TYPE public.account_type AS ENUM ('prestador', 'empresa', 'freelancer');
CREATE TYPE public.account_status AS ENUM ('pending_payment', 'pending_approval', 'active', 'suspended', 'expired');
CREATE TYPE public.plan_type AS ENUM ('single_30', 'monthly_12', 'per_request_10');
CREATE TYPE public.contract_type AS ENUM ('CLT', 'PJ', 'Freelancer', 'Estagio');
CREATE TYPE public.vaga_status AS ENUM ('active', 'paused', 'closed');
CREATE TYPE public.freelance_status AS ENUM ('active', 'closed');

-- ============ HELPER: updated_at ============
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

-- ============ USER ROLES ============
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE POLICY "users read own roles" ON public.user_roles FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admins manage roles" ON public.user_roles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ============ CATEGORIES ============
CREATE TABLE public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  icon TEXT,
  color TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read categories" ON public.categories FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admin manage categories" ON public.categories FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

INSERT INTO public.categories (name, slug, icon, color) VALUES
  ('Elétrica', 'eletrica', 'Zap', '#F59E0B'),
  ('Encanamento', 'encanamento', 'Wrench', '#3B82F6'),
  ('Construção', 'construcao', 'HardHat', '#8B5CF6'),
  ('Limpeza', 'limpeza', 'Sparkles', '#22C55E'),
  ('Beleza & Estética', 'beleza', 'Scissors', '#EC4899'),
  ('Design & Criação', 'design', 'Palette', '#FF6B2B'),
  ('Desenvolvimento Web', 'desenvolvimento', 'Code', '#1A1A2E'),
  ('Marketing Digital', 'marketing', 'Megaphone', '#EF4444'),
  ('Transporte & Fretes', 'transporte', 'Truck', '#6B7280'),
  ('Aulas Particulares', 'aulas', 'GraduationCap', '#F59E0B'),
  ('Jardinagem', 'jardinagem', 'Trees', '#22C55E'),
  ('Tecnologia & Suporte', 'tecnologia', 'Laptop', '#3B82F6');

-- ============ PROFILES ============
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  phone_whatsapp TEXT,
  city TEXT,
  state TEXT,
  type public.account_type,
  bio TEXT,
  avatar_url TEXT,
  cover_url TEXT,
  status public.account_status NOT NULL DEFAULT 'pending_payment',
  plan public.plan_type,
  plan_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT SELECT ON public.profiles TO anon;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public read active profiles" ON public.profiles FOR SELECT TO anon, authenticated
  USING (status = 'active' OR auth.uid() = id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "users update own profile" ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "users insert own profile" ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);
CREATE POLICY "admin manage profiles" ON public.profiles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', ''))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============ PRESTADORES ============
CREATE TABLE public.prestadores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  specialty TEXT,
  category_id UUID REFERENCES public.categories(id),
  portfolio_url TEXT,
  services JSONB NOT NULL DEFAULT '[]'::jsonb,
  gallery_urls TEXT[] NOT NULL DEFAULT '{}',
  rating_avg NUMERIC(2,1) NOT NULL DEFAULT 0,
  total_contacts INT NOT NULL DEFAULT 0,
  total_views INT NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.prestadores TO authenticated;
GRANT SELECT ON public.prestadores TO anon;
GRANT ALL ON public.prestadores TO service_role;
ALTER TABLE public.prestadores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read prestadores" ON public.prestadores FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = user_id AND p.status = 'active')
         OR auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "users manage own prestador" ON public.prestadores FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "admin manage prestadores" ON public.prestadores FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER trg_prestadores_updated_at BEFORE UPDATE ON public.prestadores
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ EMPRESAS ============
CREATE TABLE public.empresas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  razao_social TEXT NOT NULL,
  cnpj TEXT,
  sector TEXT,
  logo_url TEXT,
  description TEXT,
  website TEXT,
  total_views INT NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.empresas TO authenticated;
GRANT SELECT ON public.empresas TO anon;
GRANT ALL ON public.empresas TO service_role;
ALTER TABLE public.empresas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read empresas" ON public.empresas FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = user_id AND p.status = 'active')
         OR auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "users manage own empresa" ON public.empresas FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "admin manage empresas" ON public.empresas FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER trg_empresas_updated_at BEFORE UPDATE ON public.empresas
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ VAGAS ============
CREATE TABLE public.vagas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  city TEXT,
  state TEXT,
  contract_type public.contract_type NOT NULL,
  salary_range TEXT,
  requirements TEXT,
  status public.vaga_status NOT NULL DEFAULT 'active',
  total_views INT NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.vagas TO authenticated;
GRANT SELECT ON public.vagas TO anon;
GRANT ALL ON public.vagas TO service_role;
ALTER TABLE public.vagas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read active vagas" ON public.vagas FOR SELECT TO anon, authenticated
  USING (status = 'active'
         OR EXISTS (SELECT 1 FROM public.empresas e WHERE e.id = empresa_id AND e.user_id = auth.uid())
         OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "empresa manages own vagas" ON public.vagas FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.empresas e WHERE e.id = empresa_id AND e.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.empresas e WHERE e.id = empresa_id AND e.user_id = auth.uid()));
CREATE POLICY "admin manage vagas" ON public.vagas FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER trg_vagas_updated_at BEFORE UPDATE ON public.vagas
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ FREELANCE REQUESTS ============
CREATE TABLE public.freelance_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category_id UUID REFERENCES public.categories(id),
  budget_range TEXT,
  deadline DATE,
  city TEXT,
  state TEXT,
  status public.freelance_status NOT NULL DEFAULT 'active',
  total_views INT NOT NULL DEFAULT 0,
  total_interests INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.freelance_requests TO authenticated;
GRANT SELECT ON public.freelance_requests TO anon;
GRANT ALL ON public.freelance_requests TO service_role;
ALTER TABLE public.freelance_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read active freelance" ON public.freelance_requests FOR SELECT TO anon, authenticated
  USING (status = 'active' OR auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "users manage own freelance" ON public.freelance_requests FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "admin manage freelance" ON public.freelance_requests FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER trg_freelance_updated_at BEFORE UPDATE ON public.freelance_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ ADMIN LOGS ============
CREATE TABLE public.admin_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES auth.users(id),
  action TEXT NOT NULL,
  target_type TEXT,
  target_id UUID,
  message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.admin_logs TO authenticated;
GRANT ALL ON public.admin_logs TO service_role;
ALTER TABLE public.admin_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin read logs" ON public.admin_logs FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admin insert logs" ON public.admin_logs FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin') AND admin_id = auth.uid());
