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
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          role: 'student' | 'manager' | 'admin'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'student' | 'manager' | 'admin'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'student' | 'manager' | 'admin'
          created_at?: string
          updated_at?: string
        }
      }
      clubs: {
        Row: {
          id: string
          name: string
          description: string | null
          category: string
          image_url: string | null
          manager_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          category: string
          image_url?: string | null
          manager_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          category?: string
          image_url?: string | null
          manager_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      memberships: {
        Row: {
          id: string
          user_id: string
          club_id: string
          status: 'pending' | 'approved' | 'rejected'
          joined_at: string
        }
        Insert: {
          id?: string
          user_id: string
          club_id: string
          status?: 'pending' | 'approved' | 'rejected'
          joined_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          club_id?: string
          status?: 'pending' | 'approved' | 'rejected'
          joined_at?: string
        }
      }
      posts: {
        Row: {
          id: string
          club_id: string
          author_id: string
          title: string
          content: string
          image_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          club_id: string
          author_id: string
          title: string
          content: string
          image_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          club_id?: string
          author_id?: string
          title?: string
          content?: string
          image_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}

export type Profile = Database['public']['Tables']['profiles']['Row']
export type Club = Database['public']['Tables']['clubs']['Row']
export type Membership = Database['public']['Tables']['memberships']['Row']
export type Post = Database['public']['Tables']['posts']['Row']

export type ClubWithMembership = Club & {
  membership?: Membership | null
  member_count?: number
}

export type PostWithAuthor = Post & {
  author?: Profile | null
}
