export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string
          avatar_url: string | null
          role: 'client' | 'freelancer'
          description: string | null
          tags: string[] | null
          portfolio_links: string[] | null
          rating: number
          total_reviews: number
          response_count_today: number
          last_response_reset: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          name: string
          avatar_url?: string | null
          role: 'client' | 'freelancer'
          description?: string | null
          tags?: string[] | null
          portfolio_links?: string[] | null
          rating?: number
          total_reviews?: number
          response_count_today?: number
          last_response_reset?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string
          avatar_url?: string | null
          role?: 'client' | 'freelancer'
          description?: string | null
          tags?: string[] | null
          portfolio_links?: string[] | null
          rating?: number
          total_reviews?: number
          response_count_today?: number
          last_response_reset?: string
          created_at?: string
          updated_at?: string
        }
      }
      orders: {
        Row: {
          id: string
          client_id: string
          title: string
          description: string
          category: string
          budget: number
          deadline: string
          status: 'open' | 'in_progress' | 'completed' | 'cancelled'
          freelancer_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          client_id: string
          title: string
          description: string
          category: string
          budget: number
          deadline: string
          status?: 'open' | 'in_progress' | 'completed' | 'cancelled'
          freelancer_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          title?: string
          description?: string
          category?: string
          budget?: number
          deadline?: string
          status?: 'open' | 'in_progress' | 'completed' | 'cancelled'
          freelancer_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      responses: {
        Row: {
          id: string
          order_id: string
          freelancer_id: string
          message: string
          attachments: string[] | null
          bid_amount: number | null
          estimated_days: number | null
          created_at: string
        }
        Insert: {
          id?: string
          order_id: string
          freelancer_id: string
          message: string
          attachments?: string[] | null
          bid_amount?: number | null
          estimated_days?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          freelancer_id?: string
          message?: string
          attachments?: string[] | null
          bid_amount?: number | null
          estimated_days?: number | null
          created_at?: string
        }
      }
      deals: {
        Row: {
          id: string
          order_id: string
          client_id: string
          freelancer_id: string
          amount: number
          status: 'pending' | 'escrowed' | 'completed' | 'disputed' | 'cancelled'
          escrow_released: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          order_id: string
          client_id: string
          freelancer_id: string
          amount: number
          status?: 'pending' | 'escrowed' | 'completed' | 'disputed' | 'cancelled'
          escrow_released?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          client_id?: string
          freelancer_id?: string
          amount?: number
          status?: 'pending' | 'escrowed' | 'completed' | 'disputed' | 'cancelled'
          escrow_released?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      messages: {
        Row: {
          id: string
          deal_id: string
          sender_id: string
          content: string
          attachments: string[] | null
          message_type: 'text' | 'file' | 'system'
          created_at: string
        }
        Insert: {
          id?: string
          deal_id: string
          sender_id: string
          content: string
          attachments?: string[] | null
          message_type?: 'text' | 'file' | 'system'
          created_at?: string
        }
        Update: {
          id?: string
          deal_id?: string
          sender_id?: string
          content?: string
          attachments?: string[] | null
          message_type?: 'text' | 'file' | 'system'
          created_at?: string
        }
      }
      reviews: {
        Row: {
          id: string
          deal_id: string
          reviewer_id: string
          reviewed_id: string
          rating: number
          comment: string
          created_at: string
        }
        Insert: {
          id?: string
          deal_id: string
          reviewer_id: string
          reviewed_id: string
          rating: number
          comment: string
          created_at?: string
        }
        Update: {
          id?: string
          deal_id?: string
          reviewer_id?: string
          reviewed_id?: string
          rating?: number
          comment?: string
          created_at?: string
        }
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