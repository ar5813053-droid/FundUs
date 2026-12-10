/** Hand-maintained types aligned to fundus-production schema. Prefer supabase gen types when available. */
export type AccountRole = "donor" | "creator" | "admin";
export type DbCampaignStatus =
  | "draft"
  | "pending_review"
  | "published"
  | "rejected"
  | "paused"
  | "completed";
export type DbDonationStatus = "pending" | "verified" | "rejected";

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          email: string | null;
          country_code: string | null;
          region: string | null;
          city: string | null;
          street_address: string | null;
          postal_code: string | null;
          role: AccountRole;
          created_at: string;
          updated_at: string | null;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          email?: string | null;
          country_code?: string | null;
          region?: string | null;
          city?: string | null;
          street_address?: string | null;
          postal_code?: string | null;
          role?: AccountRole;
          created_at?: string;
          updated_at?: string | null;
        };
        Update: {
          full_name?: string | null;
          email?: string | null;
          country_code?: string | null;
          region?: string | null;
          city?: string | null;
          street_address?: string | null;
          postal_code?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      campaigns: {
        Row: {
          id: string;
          creator_id: string;
          slug: string;
          title: string;
          summary: string;
          description: string;
          category: string;
          goal_amount: number;
          currency: string;
          country_code: string | null;
          location: string | null;
          beneficiary_name: string | null;
          status: DbCampaignStatus;
          created_at: string;
          updated_at: string | null;
          end_at: string | null;
        };
        Insert: {
          id?: string;
          creator_id: string;
          slug: string;
          title: string;
          summary: string;
          description: string;
          category: string;
          goal_amount: number;
          currency: string;
          country_code?: string | null;
          location?: string | null;
          beneficiary_name?: string | null;
          status?: DbCampaignStatus;
          created_at?: string;
          updated_at?: string | null;
          end_at?: string | null;
        };
        Update: {
          title?: string;
          summary?: string;
          description?: string;
          category?: string;
          goal_amount?: number;
          currency?: string;
          country_code?: string | null;
          location?: string | null;
          beneficiary_name?: string | null;
          status?: DbCampaignStatus;
          updated_at?: string | null;
          end_at?: string | null;
          slug?: string;
        };
        Relationships: [];
      };
      campaign_media: {
        Row: {
          id: string;
          campaign_id: string;
          media_type: "image" | "video";
          storage_path: string;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          campaign_id: string;
          media_type: "image" | "video";
          storage_path: string;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          media_type?: "image" | "video";
          storage_path?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
      campaign_payment_methods: {
        Row: {
          id: string;
          campaign_id: string;
          provider: string;
          method_label: string;
          recipient_name: string;
          payment_link: string | null;
          payment_instructions: string | null;
          qr_storage_path: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          campaign_id: string;
          provider: string;
          method_label: string;
          recipient_name: string;
          payment_link?: string | null;
          payment_instructions?: string | null;
          qr_storage_path?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          provider?: string;
          method_label?: string;
          recipient_name?: string;
          payment_link?: string | null;
          payment_instructions?: string | null;
          qr_storage_path?: string | null;
          is_active?: boolean;
        };
        Relationships: [];
      };
      donations: {
        Row: {
          id: string;
          campaign_id: string;
          donor_id: string | null;
          donor_name: string;
          donor_email: string;
          amount: number;
          currency: string;
          transaction_reference: string;
          payment_date: string;
          message: string | null;
          receipt_storage_path: string | null;
          status: DbDonationStatus;
          review_note: string | null;
          created_at: string;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          campaign_id: string;
          donor_id?: string | null;
          donor_name: string;
          donor_email: string;
          amount: number;
          currency: string;
          transaction_reference: string;
          payment_date: string;
          message?: string | null;
          receipt_storage_path?: string | null;
          status?: DbDonationStatus;
          review_note?: string | null;
          created_at?: string;
          updated_at?: string | null;
        };
        Update: {
          status?: DbDonationStatus;
          review_note?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      donation_verification_events: {
        Row: {
          id: string;
          donation_id: string;
          actor_id: string | null;
          previous_status: DbDonationStatus | null;
          new_status: DbDonationStatus;
          note: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          donation_id: string;
          actor_id?: string | null;
          previous_status?: DbDonationStatus | null;
          new_status: DbDonationStatus;
          note?: string | null;
          created_at?: string;
        };
        Update: never;
        Relationships: [];
      };
    };
    Views: {
      campaign_fundraising_totals: {
        Row: {
          campaign_id: string;
          verified_amount: number;
          verified_count: number;
        };
        Relationships: [];
      };
    };
    Functions: {
      verify_donation: {
        Args: {
          p_donation_id: string;
          p_status: DbDonationStatus;
          p_note?: string | null;
        };
        Returns: undefined;
      };
    };
    Enums: {
      account_role: AccountRole;
      campaign_status: DbCampaignStatus;
      donation_status: DbDonationStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}
