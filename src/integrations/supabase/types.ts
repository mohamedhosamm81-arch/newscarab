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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      admin_access: {
        Row: {
          created_at: string
          must_change_password: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          must_change_password?: boolean
          user_id: string
        }
        Update: {
          created_at?: string
          must_change_password?: boolean
          user_id?: string
        }
        Relationships: []
      }
      admin_settings: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      admin_setup_state: {
        Row: {
          claimed: boolean
          id: boolean
        }
        ComputedFields: never
        Insert: {
          claimed?: boolean
          id?: boolean
        }
        Update: {
          claimed?: boolean
          id?: boolean
        }
        Relationships: []
      }
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          changed_fields: string[] | null
          created_at: string
          id: number
          row_id: string | null
          table_name: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          changed_fields?: string[] | null
          created_at?: string
          id?: never
          row_id?: string | null
          table_name: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          changed_fields?: string[] | null
          created_at?: string
          id?: never
          row_id?: string | null
          table_name?: string
        }
        Relationships: []
      }
      branch_translations: {
        Row: {
          address: string | null
          branch_id: string
          id: string
          locale: string
          name: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          branch_id: string
          id?: string
          locale: string
          name?: string | null
        }
        Update: {
          address?: string | null
          branch_id?: string
          id?: string
          locale?: string
          name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "branch_translations_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      branches: {
        Row: {
          address: string | null
          coming_soon: boolean
          email: string | null
          id: string
          is_active: boolean
          name: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          coming_soon?: boolean
          email?: string | null
          id?: string
          is_active?: boolean
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          address?: string | null
          coming_soon?: boolean
          email?: string | null
          id?: string
          is_active?: boolean
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      feedback: {
        Row: {
          branch_id: string
          category: Database["public"]["Enums"]["feedback_category"]
          contact: string | null
          created_at: string
          id: string
          language: string
          message: string
          message_en: string | null
          rating: number
          reply_approved_at: string | null
          reply_draft: string | null
          reply_status: string
          sender_name: string | null
          staff_id: string | null
          status: Database["public"]["Enums"]["feedback_status"]
        }
        ComputedFields: never
        Insert: {
          branch_id: string
          category: Database["public"]["Enums"]["feedback_category"]
          contact?: string | null
          created_at?: string
          id?: string
          language: string
          message: string
          message_en?: string | null
          rating: number
          reply_approved_at?: string | null
          reply_draft?: string | null
          reply_status?: string
          sender_name?: string | null
          staff_id?: string | null
          status?: Database["public"]["Enums"]["feedback_status"]
        }
        Update: {
          branch_id?: string
          category?: Database["public"]["Enums"]["feedback_category"]
          contact?: string | null
          created_at?: string
          id?: string
          language?: string
          message?: string
          message_en?: string | null
          rating?: number
          reply_approved_at?: string | null
          reply_draft?: string | null
          reply_status?: string
          sender_name?: string | null
          staff_id?: string | null
          status?: Database["public"]["Enums"]["feedback_status"]
        }
        Relationships: [
          {
            foreignKeyName: "feedback_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedback_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      link_translations: {
        Row: {
          id: string
          label: string
          link_id: string
          locale: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          label: string
          link_id: string
          locale: string
        }
        Update: {
          id?: string
          label?: string
          link_id?: string
          locale?: string
        }
        Relationships: [
          {
            foreignKeyName: "link_translations_link_id_fkey"
            columns: ["link_id"]
            isOneToOne: false
            referencedRelation: "links"
            referencedColumns: ["id"]
          },
        ]
      }
      links: {
        Row: {
          icon: string
          id: string
          is_active: boolean
          label: string
          sort_order: number
          url: string
        }
        ComputedFields: never
        Insert: {
          icon: string
          id?: string
          is_active?: boolean
          label: string
          sort_order?: number
          url: string
        }
        Update: {
          icon?: string
          id?: string
          is_active?: boolean
          label?: string
          sort_order?: number
          url?: string
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          action: string
          created_at: string
          id: number
          key_hash: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          id?: never
          key_hash: string
        }
        Update: {
          action?: string
          created_at?: string
          id?: never
          key_hash?: string
        }
        Relationships: []
      }
      scan_events: {
        Row: {
          branch_id: string | null
          created_at: string
          id: string
          language: string
          path: string
          source: Database["public"]["Enums"]["scan_source"]
        }
        ComputedFields: never
        Insert: {
          branch_id?: string | null
          created_at?: string
          id?: string
          language: string
          path: string
          source: Database["public"]["Enums"]["scan_source"]
        }
        Update: {
          branch_id?: string | null
          created_at?: string
          id?: string
          language?: string
          path?: string
          source?: Database["public"]["Enums"]["scan_source"]
        }
        Relationships: [
          {
            foreignKeyName: "scan_events_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          key: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      site_settings_translations: {
        Row: {
          key: string
          locale: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          locale: string
          value: string
        }
        Update: {
          key?: string
          locale?: string
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_settings_translations_key_fkey"
            columns: ["key"]
            isOneToOne: false
            referencedRelation: "site_settings"
            referencedColumns: ["key"]
          },
        ]
      }
      staff: {
        Row: {
          branch_id: string
          department: Database["public"]["Enums"]["department"]
          email: string | null
          id: string
          is_active: boolean
          name: string
          phone: string | null
          sort_order: number
          title: string | null
        }
        ComputedFields: never
        Insert: {
          branch_id: string
          department: Database["public"]["Enums"]["department"]
          email?: string | null
          id?: string
          is_active?: boolean
          name: string
          phone?: string | null
          sort_order?: number
          title?: string | null
        }
        Update: {
          branch_id?: string
          department?: Database["public"]["Enums"]["department"]
          email?: string | null
          id?: string
          is_active?: boolean
          name?: string
          phone?: string | null
          sort_order?: number
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_translations: {
        Row: {
          id: string
          locale: string
          name: string | null
          staff_id: string
          title: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          locale: string
          name?: string | null
          staff_id: string
          title?: string | null
        }
        Update: {
          id?: string
          locale?: string
          name?: string | null
          staff_id?: string
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_translations_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_password_change_required: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      admin_setup_is_open: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      claim_first_admin: { Args: { _user_id: string }; Returns: boolean }
      consume_visitor_limit: {
        Args: { _action: string; _key: string; _limit: number }
        Returns: boolean
      }
      get_public_snapshot: { Args: { _locale: string }; Returns: Json }
      get_visit_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      grant_additional_admin: {
        Args: { _actor: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_mfa_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      purge_expired_rate_limits: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      record_public_scan: {
        Args: {
          _branch_slug?: string
          _key: string
          _language: string
          _path: string
          _source: Database["public"]["Enums"]["scan_source"]
        }
        Returns: boolean
      }
      remove_admin: { Args: { _user_id: string }; Returns: boolean }
      remove_admin_as: {
        Args: { _actor: string; _user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin"
      department: "management" | "accounting" | "cashier" | "sales" | "delivery"
      feedback_category: "praise" | "feedback" | "complaint"
      feedback_status: "new" | "read" | "resolved"
      scan_source: "qr" | "direct"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin"],
      department: ["management", "accounting", "cashier", "sales", "delivery"],
      feedback_category: ["praise", "feedback", "complaint"],
      feedback_status: ["new", "read", "resolved"],
      scan_source: ["qr", "direct"],
    },
  },
} as const
