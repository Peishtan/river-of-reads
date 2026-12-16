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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      books: {
        Row: {
          author: string | null
          created_at: string
          date_read: string | null
          format: string | null
          id: string
          rating: number | null
          summary: string | null
          title: string
          user_id: string | null
          vibes: string[]
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          created_at?: string
          date_read?: string | null
          format?: string | null
          id?: string
          rating?: number | null
          summary?: string | null
          title: string
          user_id?: string | null
          vibes?: string[]
        }
        Update: {
          author?: string | null
          created_at?: string
          date_read?: string | null
          format?: string | null
          id?: string
          rating?: number | null
          summary?: string | null
          title?: string
          user_id?: string | null
          vibes?: string[]
        }
        Relationships: []
      }
      feedback: {
        Row: {
          book_title: string | null
          created_at: string
          feedback_type: string
          id: string
          message: string
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          book_title?: string | null
          created_at?: string
          feedback_type?: string
          id?: string
          message: string
          status?: string
          user_id?: string | null
        }
        Update: {
          book_title?: string | null
          created_at?: string
          feedback_type?: string
          id?: string
          message?: string
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
      river_settings: {
        Row: {
          color_hsl: string
          created_at: string
          id: string
          updated_at: string
          user_id: string | null
          vibe_key: string
        }
        ComputedFields: never
        Insert: {
          color_hsl: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string | null
          vibe_key: string
        }
        Update: {
          color_hsl?: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string | null
          vibe_key?: string
        }
        Relationships: []
      }
      tag_mappings: {
        Row: {
          created_at: string
          id: string
          tag: string
          user_id: string
          vibe_key: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          tag: string
          user_id: string
          vibe_key: string
        }
        Update: {
          created_at?: string
          id?: string
          tag?: string
          user_id?: string
          vibe_key?: string
        }
        Relationships: []
      }
      tie_up_picks: {
        Row: {
          book_id: string
          created_at: string
          id: string
          kind: string
          note: string | null
          user_id: string
          year: number
        }
        ComputedFields: never
        Insert: {
          book_id: string
          created_at?: string
          id?: string
          kind: string
          note?: string | null
          user_id?: string
          year: number
        }
        Update: {
          book_id?: string
          created_at?: string
          id?: string
          kind?: string
          note?: string | null
          user_id?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "tie_up_picks_book_id_fkey"
            columns: ["book_id"]
            isOneToOne: false
            referencedRelation: "books"
            referencedColumns: ["id"]
          },
        ]
      }
      tributaries: {
        Row: {
          author: string | null
          created_at: string
          dismissed: boolean
          external_url: string | null
          id: string
          reason: string | null
          source_streams: string[]
          title: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          created_at?: string
          dismissed?: boolean
          external_url?: string | null
          id?: string
          reason?: string | null
          source_streams?: string[]
          title: string
          user_id?: string | null
        }
        Update: {
          author?: string | null
          created_at?: string
          dismissed?: boolean
          external_url?: string | null
          id?: string
          reason?: string | null
          source_streams?: string[]
          title?: string
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
