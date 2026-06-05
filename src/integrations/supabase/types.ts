export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      admin_logs: {
        Row: {
          action: string
          admin_id: string
          created_at: string
          id: string
          message: string | null
          target_id: string | null
          target_type: string | null
        }
        Insert: {
          action: string
          admin_id: string
          created_at?: string
          id?: string
          message?: string | null
          target_id?: string | null
          target_type?: string | null
        }
        Update: {
          action?: string
          admin_id?: string
          created_at?: string
          id?: string
          message?: string | null
          target_id?: string | null
          target_type?: string | null
        }
        Relationships: []
      }
payment_transactions: {
  Row: {
    id: string
    user_id: string
    user_email: string
    plan: Database["public"]["Enums"]["plan_type"]
    amount: number
    status: string
    kind: string
    method: string
    note: string | null
    external_id: string | null
    metadata: Json | null
    created_at: string
    updated_at: string
  }
  Insert: {
    id?: string
    user_id: string
    user_email: string
    plan: Database["public"]["Enums"]["plan_type"]
    amount: number
    status?: string
    kind?: string
    method?: string
    note?: string | null
    external_id?: string | null
    metadata?: Json | null
    created_at?: string
    updated_at?: string
  }
  Update: {
    id?: string
    user_id?: string
    user_email?: string
    plan?: Database["public"]["Enums"]["plan_type"]
    amount?: number
    status?: string
    kind?: string
    method?: string
    note?: string | null
    external_id?: string | null
    metadata?: Json | null
    created_at?: string
    updated_at?: string
  }
  Relationships: []
}
      categories: {
        Row: {
          color: string | null
          created_at: string
          icon: string | null
          id: string
          name: string
          slug: string
        }
        Insert: {
          color?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          name: string
          slug: string
        }
        Update: {
          color?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      empresas: {
        Row: {
          cnpj: string | null
          created_at: string
          description: string | null
          id: string
          is_featured: boolean
          logo_url: string | null
          razao_social: string
          sector: string | null
          total_views: number
          updated_at: string
          user_id: string
          website: string | null
        }
        Insert: {
          cnpj?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_featured?: boolean
          logo_url?: string | null
          razao_social: string
          sector?: string | null
          total_views?: number
          updated_at?: string
          user_id: string
          website?: string | null
        }
        Update: {
          cnpj?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_featured?: boolean
          logo_url?: string | null
          razao_social?: string
          sector?: string | null
          total_views?: number
          updated_at?: string
          user_id?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "empresas_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      freelance_requests: {
        Row: {
          budget_range: string | null
          category_id: string | null
          city: string | null
          created_at: string
          deadline: string | null
          description: string
          id: string
          state: string | null
          status: Database["public"]["Enums"]["freelance_status"]
          title: string
          total_interests: number
          total_views: number
          updated_at: string
          user_id: string
        }
        Insert: {
          budget_range?: string | null
          category_id?: string | null
          city?: string | null
          created_at?: string
          deadline?: string | null
          description: string
          id?: string
          state?: string | null
          status?: Database["public"]["Enums"]["freelance_status"]
          title: string
          total_interests?: number
          total_views?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          budget_range?: string | null
          category_id?: string | null
          city?: string | null
          created_at?: string
          deadline?: string | null
          description?: string
          id?: string
          state?: string | null
          status?: Database["public"]["Enums"]["freelance_status"]
          title?: string
          total_interests?: number
          total_views?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "freelance_requests_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "freelance_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      prestadores: {
        Row: {
          category_id: string | null
          created_at: string
          gallery_urls: string[]
          id: string
          is_featured: boolean
          portfolio_url: string | null
          rating_avg: number
          services: Json
          specialty: string | null
          total_contacts: number
          total_views: number
          updated_at: string
          user_id: string
        }
        Insert: {
          category_id?: string | null
          created_at?: string
          gallery_urls?: string[]
          id?: string
          is_featured?: boolean
          portfolio_url?: string | null
          rating_avg?: number
          services?: Json
          specialty?: string | null
          total_contacts?: number
          total_views?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          gallery_urls?: string[]
          id?: string
          is_featured?: boolean
          portfolio_url?: string | null
          rating_avg?: number
          services?: Json
          specialty?: string | null
          total_contacts?: number
          total_views?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "prestadores_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestadores_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          city: string | null
          cover_url: string | null
          created_at: string
          email: string
          full_name: string | null
          id: string
          phone_whatsapp: string | null
          plan: Database["public"]["Enums"]["plan_type"] | null
          plan_expires_at: string | null
          state: string | null
          status: Database["public"]["Enums"]["account_status"]
          type: Database["public"]["Enums"]["account_type"] | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          cover_url?: string | null
          created_at?: string
          email: string
          full_name?: string | null
          id: string
          phone_whatsapp?: string | null
          plan?: Database["public"]["Enums"]["plan_type"] | null
          plan_expires_at?: string | null
          state?: string | null
          status?: Database["public"]["Enums"]["account_status"]
          type?: Database["public"]["Enums"]["account_type"] | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          cover_url?: string | null
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          phone_whatsapp?: string | null
          plan?: Database["public"]["Enums"]["plan_type"] | null
          plan_expires_at?: string | null
          state?: string | null
          status?: Database["public"]["Enums"]["account_status"]
          type?: Database["public"]["Enums"]["account_type"] | null
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vagas: {
        Row: {
          city: string | null
          contract_type: Database["public"]["Enums"]["contract_type"]
          created_at: string
          description: string
          empresa_id: string
          expires_at: string | null
          id: string
          is_featured: boolean
          requirements: string | null
          salary_range: string | null
          state: string | null
          status: Database["public"]["Enums"]["vaga_status"]
          title: string
          total_views: number
          updated_at: string
        }
        Insert: {
          city?: string | null
          contract_type: Database["public"]["Enums"]["contract_type"]
          created_at?: string
          description: string
          empresa_id: string
          expires_at?: string | null
          id?: string
          is_featured?: boolean
          requirements?: string | null
          salary_range?: string | null
          state?: string | null
          status?: Database["public"]["Enums"]["vaga_status"]
          title: string
          total_views?: number
          updated_at?: string
        }
        Update: {
          city?: string | null
          contract_type?: Database["public"]["Enums"]["contract_type"]
          created_at?: string
          description?: string
          empresa_id?: string
          expires_at?: string | null
          id?: string
          is_featured?: boolean
          requirements?: string | null
          salary_range?: string | null
          state?: string | null
          status?: Database["public"]["Enums"]["vaga_status"]
          title?: string
          total_views?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "vagas_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      account_status:
        | "pending_payment"
        | "pending_approval"
        | "active"
        | "suspended"
        | "expired"
      account_type: "prestador" | "empresa" | "freelancer"
      app_role: "admin" | "user"
      contract_type: "CLT" | "PJ" | "Freelancer" | "Estagio"
      freelance_status: "active" | "closed"
      plan_type: "single_30" | "monthly_12" | "per_request_10"
      vaga_status: "active" | "paused" | "closed"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      account_status: [
        "pending_payment",
        "pending_approval",
        "active",
        "suspended",
        "expired",
      ],
      account_type: ["prestador", "empresa", "freelancer"],
      app_role: ["admin", "user"],
      contract_type: ["CLT", "PJ", "Freelancer", "Estagio"],
      freelance_status: ["active", "closed"],
      plan_type: ["single_30", "monthly_12", "per_request_10"],
      vaga_status: ["active", "paused", "closed"],
    },
  },
} as const
