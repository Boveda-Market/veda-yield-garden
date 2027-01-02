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
      account_profiles: {
        Row: {
          avatar: string
          created_at: string
          display_name: string
          photo: string
          privy_user_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar?: string
          created_at?: string
          display_name?: string
          photo?: string
          privy_user_id: string
          updated_at?: string
        }
        Update: {
          avatar?: string
          created_at?: string
          display_name?: string
          photo?: string
          privy_user_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      activation_attempts: {
        Row: {
          confirmed_at: string | null
          created_at: string
          fee_micro: string
          last_valid_block_height: number
          privy_user_id: string
          signature: string
          wallet: string
        }
        ComputedFields: never
        Insert: {
          confirmed_at?: string | null
          created_at?: string
          fee_micro: string
          last_valid_block_height?: number
          privy_user_id: string
          signature: string
          wallet: string
        }
        Update: {
          confirmed_at?: string | null
          created_at?: string
          fee_micro?: string
          last_valid_block_height?: number
          privy_user_id?: string
          signature?: string
          wallet?: string
        }
        Relationships: []
      }
      activation_trials: {
        Row: {
          activated_at: string
          activation_signature: string
          clean_through: string | null
          created_at: string
          forfeit_signature: string | null
          privy_user_id: string
          refund_last_valid_block_height: number | null
          refund_locked_at: string | null
          refund_signature: string | null
          refunded_at: string | null
          status: string
          updated_at: string
          wallet: string
        }
        ComputedFields: never
        Insert: {
          activated_at: string
          activation_signature: string
          clean_through?: string | null
          created_at?: string
          forfeit_signature?: string | null
          privy_user_id: string
          refund_last_valid_block_height?: number | null
          refund_locked_at?: string | null
          refund_signature?: string | null
          refunded_at?: string | null
          status?: string
          updated_at?: string
          wallet: string
        }
        Update: {
          activated_at?: string
          activation_signature?: string
          clean_through?: string | null
          created_at?: string
          forfeit_signature?: string | null
          privy_user_id?: string
          refund_last_valid_block_height?: number | null
          refund_locked_at?: string | null
          refund_signature?: string | null
          refunded_at?: string | null
          status?: string
          updated_at?: string
          wallet?: string
        }
        Relationships: []
      }
      affiliate_applications: {
        Row: {
          audience: string
          channel: string
          created_at: string
          id: string
          privy_user_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          audience?: string
          channel: string
          created_at?: string
          id?: string
          privy_user_id: string
          status?: string
        }
        Update: {
          audience?: string
          channel?: string
          created_at?: string
          id?: string
          privy_user_id?: string
          status?: string
        }
        Relationships: []
      }
      affiliate_earnings: {
        Row: {
          affiliate_privy_id: string
          commission_raw: number
          created_at: string
          fee_raw: number
          kind: string
          level: number
          paid_at: string | null
          payout_signature: string | null
          referred_privy_id: string
          share_bps: number
          signature: string
          status: string
        }
        ComputedFields: never
        Insert: {
          affiliate_privy_id: string
          commission_raw: number
          created_at?: string
          fee_raw: number
          kind: string
          level?: number
          paid_at?: string | null
          payout_signature?: string | null
          referred_privy_id: string
          share_bps: number
          signature: string
          status?: string
        }
        Update: {
          affiliate_privy_id?: string
          commission_raw?: number
          created_at?: string
          fee_raw?: number
          kind?: string
          level?: number
          paid_at?: string | null
          payout_signature?: string | null
          referred_privy_id?: string
          share_bps?: number
          signature?: string
          status?: string
        }
        Relationships: []
      }
      affiliate_upgrade_attempts: {
        Row: {
          created_at: string
          id: string
          privy_user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          privy_user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          privy_user_id?: string
        }
        Relationships: []
      }
      affiliate_upgrade_codes: {
        Row: {
          code: string
          created_at: string
          is_active: boolean
          max_uses: number
          share_bps: number
          times_used: number
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          is_active?: boolean
          max_uses?: number
          share_bps: number
          times_used?: number
        }
        Update: {
          code?: string
          created_at?: string
          is_active?: boolean
          max_uses?: number
          share_bps?: number
          times_used?: number
        }
        Relationships: []
      }
      affiliate_upgrade_redemptions: {
        Row: {
          code: string
          privy_user_id: string
          redeemed_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          privy_user_id: string
          redeemed_at?: string
        }
        Update: {
          code?: string
          privy_user_id?: string
          redeemed_at?: string
        }
        Relationships: []
      }
      affiliates: {
        Row: {
          code: string
          created_at: string
          payout_wallet: string | null
          privy_user_id: string
          share_bps: number
          tier: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          payout_wallet?: string | null
          privy_user_id: string
          share_bps?: number
          tier?: string
        }
        Update: {
          code?: string
          created_at?: string
          payout_wallet?: string | null
          privy_user_id?: string
          share_bps?: number
          tier?: string
        }
        Relationships: []
      }
      app_presence: {
        Row: {
          first_seen: string
          id: string
          last_seen: string
          privy_user_id: string | null
          screen: string
        }
        ComputedFields: never
        Insert: {
          first_seen?: string
          id: string
          last_seen?: string
          privy_user_id?: string | null
          screen?: string
        }
        Update: {
          first_seen?: string
          id?: string
          last_seen?: string
          privy_user_id?: string | null
          screen?: string
        }
        Relationships: []
      }
      autopilot_enrollments: {
        Row: {
          created_at: string
          enabled: boolean
          last_attempt_at: string | null
          last_gains_usd: number | null
          last_rebalance_at: string | null
          last_result: string | null
          last_signature: string | null
          privy_user_id: string
          run_lock_until: string | null
          run_token: string | null
          updated_at: string
          wallet: string
          wallet_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enabled?: boolean
          last_attempt_at?: string | null
          last_gains_usd?: number | null
          last_rebalance_at?: string | null
          last_result?: string | null
          last_signature?: string | null
          privy_user_id: string
          run_lock_until?: string | null
          run_token?: string | null
          updated_at?: string
          wallet: string
          wallet_id: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          last_attempt_at?: string | null
          last_gains_usd?: number | null
          last_rebalance_at?: string | null
          last_result?: string | null
          last_signature?: string | null
          privy_user_id?: string
          run_lock_until?: string | null
          run_token?: string | null
          updated_at?: string
          wallet?: string
          wallet_id?: string
        }
        Relationships: []
      }
      autopilot_positions: {
        Row: {
          blockhash: string | null
          gains_destination: string
          last_attempt_at: string | null
          last_gains_usd: number | null
          last_rebalance_at: string | null
          last_result: string | null
          last_signature: string | null
          last_valid_block_height: number | null
          pending_exit_raw: string | null
          pending_harvest_raw: string | null
          pending_sweep_raw: string | null
          position: string
          protection: Json | null
          provisional_surplus_raw: string | null
          replacement: Json | null
          state: string
          submitted_at: string | null
          surplus_raw: string | null
          updated_at: string
          vault_id: string
          wallet: string
        }
        ComputedFields: never
        Insert: {
          blockhash?: string | null
          gains_destination?: string
          last_attempt_at?: string | null
          last_gains_usd?: number | null
          last_rebalance_at?: string | null
          last_result?: string | null
          last_signature?: string | null
          last_valid_block_height?: number | null
          pending_exit_raw?: string | null
          pending_harvest_raw?: string | null
          pending_sweep_raw?: string | null
          position: string
          protection?: Json | null
          provisional_surplus_raw?: string | null
          replacement?: Json | null
          state?: string
          submitted_at?: string | null
          surplus_raw?: string | null
          updated_at?: string
          vault_id: string
          wallet: string
        }
        Update: {
          blockhash?: string | null
          gains_destination?: string
          last_attempt_at?: string | null
          last_gains_usd?: number | null
          last_rebalance_at?: string | null
          last_result?: string | null
          last_signature?: string | null
          last_valid_block_height?: number | null
          pending_exit_raw?: string | null
          pending_harvest_raw?: string | null
          pending_sweep_raw?: string | null
          position?: string
          protection?: Json | null
          provisional_surplus_raw?: string | null
          replacement?: Json | null
          state?: string
          submitted_at?: string | null
          surplus_raw?: string | null
          updated_at?: string
          vault_id?: string
          wallet?: string
        }
        Relationships: [
          {
            foreignKeyName: "autopilot_positions_wallet_fkey"
            columns: ["wallet"]
            isOneToOne: false
            referencedRelation: "autopilot_enrollments"
            referencedColumns: ["wallet"]
          },
        ]
      }
      blog_topic_ideas: {
        Row: {
          country: string
          created_at: string
          draft_en: string | null
          draft_es: string | null
          drafted_at: string | null
          id: string
          intent: string
          query: string
          score: number
          seed: string
          status: string
          title_en: string
          title_es: string
          why: string
        }
        ComputedFields: never
        Insert: {
          country?: string
          created_at?: string
          draft_en?: string | null
          draft_es?: string | null
          drafted_at?: string | null
          id?: string
          intent: string
          query: string
          score: number
          seed: string
          status?: string
          title_en: string
          title_es: string
          why: string
        }
        Update: {
          country?: string
          created_at?: string
          draft_en?: string | null
          draft_es?: string | null
          drafted_at?: string | null
          id?: string
          intent?: string
          query?: string
          score?: number
          seed?: string
          status?: string
          title_en?: string
          title_es?: string
          why?: string
        }
        Relationships: []
      }
      cashapp_withdraw_alerts: {
        Row: {
          btc: string
          created_at: string
          done: boolean
          privy_user_id: string
          shift_id: string
          signature: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          btc: string
          created_at?: string
          done?: boolean
          privy_user_id: string
          shift_id: string
          signature: string
          status?: string
          updated_at?: string
        }
        Update: {
          btc?: string
          created_at?: string
          done?: boolean
          privy_user_id?: string
          shift_id?: string
          signature?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      coinbase_onramps: {
        Row: {
          first_at: string
          privy_user_id: string
        }
        ComputedFields: never
        Insert: {
          first_at?: string
          privy_user_id: string
        }
        Update: {
          first_at?: string
          privy_user_id?: string
        }
        Relationships: []
      }
      consultation_requests: {
        Row: {
          company: string
          created_at: string
          email: string
          goal: string
          id: string
          message: string
          name: string
          site_url: string
          status: string
        }
        ComputedFields: never
        Insert: {
          company?: string
          created_at?: string
          email: string
          goal?: string
          id: string
          message: string
          name: string
          site_url?: string
          status?: string
        }
        Update: {
          company?: string
          created_at?: string
          email?: string
          goal?: string
          id?: string
          message?: string
          name?: string
          site_url?: string
          status?: string
        }
        Relationships: []
      }
      email_submissions: {
        Row: {
          consent_version: string
          consented_at: string
          created_at: string
          email: string
          id: string
        }
        ComputedFields: never
        Insert: {
          consent_version: string
          consented_at?: string
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          consent_version?: string
          consented_at?: string
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      incoming_deposits: {
        Row: {
          baseline_micro: string | null
          closed: boolean
          created_at: string
          credited: boolean
          deposit_address: string | null
          deposit_amount: string | null
          expires_at: string
          id: string
          mode: string
          notification_lock_until: string | null
          notified: boolean
          privy_user_id: string
          quote_id: string | null
          received_micro: string | null
          settle_amount: string | null
          settle_hash: string | null
          shift_id: string | null
          source: string
          status: string
          updated_at: string
          wallet: string
        }
        ComputedFields: never
        Insert: {
          baseline_micro?: string | null
          closed?: boolean
          created_at?: string
          credited?: boolean
          deposit_address?: string | null
          deposit_amount?: string | null
          expires_at: string
          id?: string
          mode: string
          notification_lock_until?: string | null
          notified?: boolean
          privy_user_id: string
          quote_id?: string | null
          received_micro?: string | null
          settle_amount?: string | null
          settle_hash?: string | null
          shift_id?: string | null
          source: string
          status?: string
          updated_at?: string
          wallet: string
        }
        Update: {
          baseline_micro?: string | null
          closed?: boolean
          created_at?: string
          credited?: boolean
          deposit_address?: string | null
          deposit_amount?: string | null
          expires_at?: string
          id?: string
          mode?: string
          notification_lock_until?: string | null
          notified?: boolean
          privy_user_id?: string
          quote_id?: string | null
          received_micro?: string | null
          settle_amount?: string | null
          settle_hash?: string | null
          shift_id?: string | null
          source?: string
          status?: string
          updated_at?: string
          wallet?: string
        }
        Relationships: []
      }
      journey_attributions: {
        Row: {
          deposit_card_at: string | null
          deposit_guided: boolean | null
          deposit_verified_at: string | null
          guide_source: string | null
          guide_used_at: string | null
          observed_at: string
          privy_user_id: string
          tour_completed_at: string | null
        }
        ComputedFields: never
        Insert: {
          deposit_card_at?: string | null
          deposit_guided?: boolean | null
          deposit_verified_at?: string | null
          guide_source?: string | null
          guide_used_at?: string | null
          observed_at?: string
          privy_user_id: string
          tour_completed_at?: string | null
        }
        Update: {
          deposit_card_at?: string | null
          deposit_guided?: boolean | null
          deposit_verified_at?: string | null
          guide_source?: string | null
          guide_used_at?: string | null
          observed_at?: string
          privy_user_id?: string
          tour_completed_at?: string | null
        }
        Relationships: []
      }
      moneygram_transactions: {
        Row: {
          created_at: string
          flow: string
          gross_units: number
          id: string
          mgi_id: string | null
          net_units: number
          notified: string | null
          prepared_at: string | null
          privy_user_id: string
          ramps_id: string | null
          sandbox: boolean
          session_id: string
          signature: string | null
          status: string
          updated_at: string
          wallet: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          flow: string
          gross_units?: number
          id?: string
          mgi_id?: string | null
          net_units?: number
          notified?: string | null
          prepared_at?: string | null
          privy_user_id: string
          ramps_id?: string | null
          sandbox: boolean
          session_id: string
          signature?: string | null
          status?: string
          updated_at?: string
          wallet: string
        }
        Update: {
          created_at?: string
          flow?: string
          gross_units?: number
          id?: string
          mgi_id?: string | null
          net_units?: number
          notified?: string | null
          prepared_at?: string | null
          privy_user_id?: string
          ramps_id?: string | null
          sandbox?: boolean
          session_id?: string
          signature?: string | null
          status?: string
          updated_at?: string
          wallet?: string
        }
        Relationships: []
      }
      monitor_job_progress: {
        Row: {
          cursor_value: string | null
          job: string
          last_completed_at: string | null
          last_outcome: string | null
          last_started_at: string | null
          lease_token: string | null
          lease_until: string | null
        }
        ComputedFields: never
        Insert: {
          cursor_value?: string | null
          job: string
          last_completed_at?: string | null
          last_outcome?: string | null
          last_started_at?: string | null
          lease_token?: string | null
          lease_until?: string | null
        }
        Update: {
          cursor_value?: string | null
          job?: string
          last_completed_at?: string | null
          last_outcome?: string | null
          last_started_at?: string | null
          lease_token?: string | null
          lease_until?: string | null
        }
        Relationships: []
      }
      predict_auto_close_notices: {
        Row: {
          cost_micro: string
          created_at: string
          dismissed: boolean
          estimate_micro: string
          position: string
          privy_user_id: string
          reason: string
          seen: boolean
          signature: string
          title: string
          wallet: string
        }
        ComputedFields: never
        Insert: {
          cost_micro: string
          created_at?: string
          dismissed?: boolean
          estimate_micro: string
          position: string
          privy_user_id: string
          reason: string
          seen?: boolean
          signature: string
          title: string
          wallet: string
        }
        Update: {
          cost_micro?: string
          created_at?: string
          dismissed?: boolean
          estimate_micro?: string
          position?: string
          privy_user_id?: string
          reason?: string
          seen?: boolean
          signature?: string
          title?: string
          wallet?: string
        }
        Relationships: []
      }
      predict_paper_auto: {
        Row: {
          budget_alerted_at: string | null
          budget_micro: number
          budget_reset_at: string
          created_at: string
          enabled: boolean
          open_plays: NonNullable<Json>
          privy_user_id: string
          total_reset_at: string
          updated_at: string
          volume_paused: boolean
          wallet: string
        }
        ComputedFields: never
        Insert: {
          budget_alerted_at?: string | null
          budget_micro?: number
          budget_reset_at?: string
          created_at?: string
          enabled?: boolean
          open_plays?: NonNullable<Json>
          privy_user_id: string
          total_reset_at?: string
          updated_at?: string
          volume_paused?: boolean
          wallet: string
        }
        Update: {
          budget_alerted_at?: string | null
          budget_micro?: number
          budget_reset_at?: string
          created_at?: string
          enabled?: boolean
          open_plays?: NonNullable<Json>
          privy_user_id?: string
          total_reset_at?: string
          updated_at?: string
          volume_paused?: boolean
          wallet?: string
        }
        Relationships: []
      }
      predict_paper_budget_fundings: {
        Row: {
          amount_micro: number
          created_at: string
          id: string
          privy_user_id: string
          wallet: string
        }
        ComputedFields: never
        Insert: {
          amount_micro: number
          created_at?: string
          id?: string
          privy_user_id: string
          wallet: string
        }
        Update: {
          amount_micro?: number
          created_at?: string
          id?: string
          privy_user_id?: string
          wallet?: string
        }
        Relationships: []
      }
      predict_paper_plays: {
        Row: {
          asset: string
          auto: boolean
          closed_at: string
          contracts_micro: number
          cost_micro: number
          created_at: string
          dismissed_at: string | null
          entry_price: number
          events: NonNullable<Json>
          final_micro: number
          opened_at: string
          outcome: string
          peak_micro: number
          play_id: string
          price_path: NonNullable<Json>
          privy_user_id: string
          profile: string | null
          round_close_at: string
          round_complete: boolean
          round_id: string
          round_window: string
          seconds: number
          shielded: boolean
          side: string
          updated_at: string
          wallet: string
        }
        ComputedFields: never
        Insert: {
          asset: string
          auto?: boolean
          closed_at: string
          contracts_micro: number
          cost_micro: number
          created_at?: string
          dismissed_at?: string | null
          entry_price: number
          events?: NonNullable<Json>
          final_micro: number
          opened_at: string
          outcome: string
          peak_micro: number
          play_id: string
          price_path?: NonNullable<Json>
          privy_user_id: string
          profile?: string | null
          round_close_at: string
          round_complete?: boolean
          round_id: string
          round_window: string
          seconds: number
          shielded?: boolean
          side: string
          updated_at?: string
          wallet: string
        }
        Update: {
          asset?: string
          auto?: boolean
          closed_at?: string
          contracts_micro?: number
          cost_micro?: number
          created_at?: string
          dismissed_at?: string | null
          entry_price?: number
          events?: NonNullable<Json>
          final_micro?: number
          opened_at?: string
          outcome?: string
          peak_micro?: number
          play_id?: string
          price_path?: NonNullable<Json>
          privy_user_id?: string
          profile?: string | null
          round_close_at?: string
          round_complete?: boolean
          round_id?: string
          round_window?: string
          seconds?: number
          shielded?: boolean
          side?: string
          updated_at?: string
          wallet?: string
        }
        Relationships: []
      }
      predict_real_plays: {
        Row: {
          asset: string
          cost_micro: number
          created_at: string
          market_id: string
          order_pubkey: string | null
          privy_user_id: string
          round_window: string
          side: string
          signature: string
          wallet: string
        }
        ComputedFields: never
        Insert: {
          asset: string
          cost_micro: number
          created_at?: string
          market_id: string
          order_pubkey?: string | null
          privy_user_id: string
          round_window: string
          side: string
          signature: string
          wallet: string
        }
        Update: {
          asset?: string
          cost_micro?: number
          created_at?: string
          market_id?: string
          order_pubkey?: string | null
          privy_user_id?: string
          round_window?: string
          side?: string
          signature?: string
          wallet?: string
        }
        Relationships: []
      }
      predict_result_alerts: {
        Row: {
          outcome: string
          position: string
          privy_user_id: string
          sent_at: string
        }
        ComputedFields: never
        Insert: {
          outcome: string
          position: string
          privy_user_id: string
          sent_at?: string
        }
        Update: {
          outcome?: string
          position?: string
          privy_user_id?: string
          sent_at?: string
        }
        Relationships: []
      }
      predict_round_logs: {
        Row: {
          asset: string
          btc_context: NonNullable<Json>
          btc_flow: NonNullable<Json>
          btc_volume: Json | null
          close_at: string
          created_at: string
          event_id: string
          last_t: number
          market_id: string
          open_at: string
          points: NonNullable<Json>
          round_window: string
          updated_at: string
          volume: number
        }
        ComputedFields: never
        Insert: {
          asset: string
          btc_context?: NonNullable<Json>
          btc_flow?: NonNullable<Json>
          btc_volume?: Json | null
          close_at: string
          created_at?: string
          event_id: string
          last_t?: number
          market_id: string
          open_at: string
          points?: NonNullable<Json>
          round_window: string
          updated_at?: string
          volume?: number
        }
        Update: {
          asset?: string
          btc_context?: NonNullable<Json>
          btc_flow?: NonNullable<Json>
          btc_volume?: Json | null
          close_at?: string
          created_at?: string
          event_id?: string
          last_t?: number
          market_id?: string
          open_at?: string
          points?: NonNullable<Json>
          round_window?: string
          updated_at?: string
          volume?: number
        }
        Relationships: []
      }
      referrals: {
        Row: {
          affiliate_privy_id: string
          created_at: string
          referred_privy_id: string
          wallet: string | null
        }
        ComputedFields: never
        Insert: {
          affiliate_privy_id: string
          created_at?: string
          referred_privy_id: string
          wallet?: string | null
        }
        Update: {
          affiliate_privy_id?: string
          created_at?: string
          referred_privy_id?: string
          wallet?: string | null
        }
        Relationships: []
      }
      stablecoin_withdrawals: {
        Row: {
          completed_notified: boolean
          created_at: string
          deposit_address: string | null
          deposit_amount: string
          destination: string
          expires_at: string
          notification_lock_until: string | null
          privy_user_id: string
          quote_id: string
          settle_amount: string
          shift_id: string | null
          signature: string | null
          started_notified: boolean
          status: string
          updated_at: string
          wallet: string
        }
        ComputedFields: never
        Insert: {
          completed_notified?: boolean
          created_at?: string
          deposit_address?: string | null
          deposit_amount: string
          destination: string
          expires_at: string
          notification_lock_until?: string | null
          privy_user_id: string
          quote_id: string
          settle_amount: string
          shift_id?: string | null
          signature?: string | null
          started_notified?: boolean
          status?: string
          updated_at?: string
          wallet: string
        }
        Update: {
          completed_notified?: boolean
          created_at?: string
          deposit_address?: string | null
          deposit_amount?: string
          destination?: string
          expires_at?: string
          notification_lock_until?: string | null
          privy_user_id?: string
          quote_id?: string
          settle_amount?: string
          shift_id?: string | null
          signature?: string | null
          started_notified?: boolean
          status?: string
          updated_at?: string
          wallet?: string
        }
        Relationships: []
      }
      strategy_autopilot_credits: {
        Row: {
          cash_floor_micro: string
          credit_micro: string
          harvest_blockhash: string
          harvest_height: number
          harvest_signature: string
          harvest_submitted_at: string
          minimum_credit_micro: string
          rebalance_blockhash: string | null
          rebalance_height: number | null
          rebalance_signature: string | null
          rebalance_submitted_at: string | null
          source_position: string
          source_vault: string
          state: string
          target_position: string
          target_vault: string
          updated_at: string
          wallet: string
        }
        ComputedFields: never
        Insert: {
          cash_floor_micro: string
          credit_micro?: string
          harvest_blockhash: string
          harvest_height: number
          harvest_signature: string
          harvest_submitted_at: string
          minimum_credit_micro: string
          rebalance_blockhash?: string | null
          rebalance_height?: number | null
          rebalance_signature?: string | null
          rebalance_submitted_at?: string | null
          source_position: string
          source_vault: string
          state: string
          target_position: string
          target_vault: string
          updated_at?: string
          wallet: string
        }
        Update: {
          cash_floor_micro?: string
          credit_micro?: string
          harvest_blockhash?: string
          harvest_height?: number
          harvest_signature?: string
          harvest_submitted_at?: string
          minimum_credit_micro?: string
          rebalance_blockhash?: string | null
          rebalance_height?: number | null
          rebalance_signature?: string | null
          rebalance_submitted_at?: string | null
          source_position?: string
          source_vault?: string
          state?: string
          target_position?: string
          target_vault?: string
          updated_at?: string
          wallet?: string
        }
        Relationships: []
      }
      strategy_pairs: {
        Row: {
          btc_position: string
          created_at: string
          privy_user_id: string
          trump_position: string
          wallet: string
        }
        ComputedFields: never
        Insert: {
          btc_position: string
          created_at?: string
          privy_user_id: string
          trump_position: string
          wallet: string
        }
        Update: {
          btc_position?: string
          created_at?: string
          privy_user_id?: string
          trump_position?: string
          wallet?: string
        }
        Relationships: []
      }
      system_service_status: {
        Row: {
          first_down_at: string | null
          operator_alerted: boolean
          public_alerted: boolean
          service: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          first_down_at?: string | null
          operator_alerted?: boolean
          public_alerted?: boolean
          service: string
          updated_at?: string
        }
        Update: {
          first_down_at?: string | null
          operator_alerted?: boolean
          public_alerted?: boolean
          service?: string
          updated_at?: string
        }
        Relationships: []
      }
      telegram_links: {
        Row: {
          alerts_enabled: boolean
          chat_id: number | null
          code_expires_at: string | null
          created_at: string
          link_code: string | null
          linked_at: string | null
          muted_kinds: string[]
          privy_user_id: string
          username: string | null
          wallet: string | null
        }
        ComputedFields: never
        Insert: {
          alerts_enabled?: boolean
          chat_id?: number | null
          code_expires_at?: string | null
          created_at?: string
          link_code?: string | null
          linked_at?: string | null
          muted_kinds?: string[]
          privy_user_id: string
          username?: string | null
          wallet?: string | null
        }
        Update: {
          alerts_enabled?: boolean
          chat_id?: number | null
          code_expires_at?: string | null
          created_at?: string
          link_code?: string | null
          linked_at?: string | null
          muted_kinds?: string[]
          privy_user_id?: string
          username?: string | null
          wallet?: string | null
        }
        Relationships: []
      }
      user_suggestions: {
        Row: {
          category: string
          created_at: string
          id: string
          message: string
          privy_user_id: string
          status: string
          wallet: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          id?: string
          message: string
          privy_user_id: string
          status?: string
          wallet?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          message?: string
          privy_user_id?: string
          status?: string
          wallet?: string | null
        }
        Relationships: []
      }
      vault_gifts: {
        Row: {
          amount_micro: string
          cancel_blockhash: string | null
          cancel_last_valid_block_height: number | null
          cancel_signature: string | null
          cancelled_at: string | null
          claim_blockhash: string | null
          claim_hash: string
          claim_last_valid_block_height: number | null
          claim_signature: string | null
          claimed_at: string | null
          claimed_by_privy_id: string | null
          claimed_wallet: string | null
          created_at: string
          custody_wallet: string
          funded_at: string | null
          funding_blockhash: string | null
          funding_last_valid_block_height: number | null
          funding_signature: string | null
          id: string
          message: string
          recipient_email: string | null
          rent_lamports: string
          reserve_charge_micro: string
          reserve_lamports: string
          reserve_market_micro: string
          sender_privy_id: string
          sender_wallet: string
          status: string
          updated_at: string
          vault_id: string
        }
        ComputedFields: never
        Insert: {
          amount_micro: string
          cancel_blockhash?: string | null
          cancel_last_valid_block_height?: number | null
          cancel_signature?: string | null
          cancelled_at?: string | null
          claim_blockhash?: string | null
          claim_hash: string
          claim_last_valid_block_height?: number | null
          claim_signature?: string | null
          claimed_at?: string | null
          claimed_by_privy_id?: string | null
          claimed_wallet?: string | null
          created_at?: string
          custody_wallet: string
          funded_at?: string | null
          funding_blockhash?: string | null
          funding_last_valid_block_height?: number | null
          funding_signature?: string | null
          id: string
          message?: string
          recipient_email?: string | null
          rent_lamports: string
          reserve_charge_micro: string
          reserve_lamports: string
          reserve_market_micro: string
          sender_privy_id: string
          sender_wallet: string
          status?: string
          updated_at?: string
          vault_id: string
        }
        Update: {
          amount_micro?: string
          cancel_blockhash?: string | null
          cancel_last_valid_block_height?: number | null
          cancel_signature?: string | null
          cancelled_at?: string | null
          claim_blockhash?: string | null
          claim_hash?: string
          claim_last_valid_block_height?: number | null
          claim_signature?: string | null
          claimed_at?: string | null
          claimed_by_privy_id?: string | null
          claimed_wallet?: string | null
          created_at?: string
          custody_wallet?: string
          funded_at?: string | null
          funding_blockhash?: string | null
          funding_last_valid_block_height?: number | null
          funding_signature?: string | null
          id?: string
          message?: string
          recipient_email?: string | null
          rent_lamports?: string
          reserve_charge_micro?: string
          reserve_lamports?: string
          reserve_market_micro?: string
          sender_privy_id?: string
          sender_wallet?: string
          status?: string
          updated_at?: string
          vault_id?: string
        }
        Relationships: []
      }
      vault_tx_cache: {
        Row: {
          created_at: string
          decoder: number
          flow: Json | null
          records: NonNullable<Json>
          signature: string
          wallet: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decoder: number
          flow?: Json | null
          records: NonNullable<Json>
          signature: string
          wallet: string
        }
        Update: {
          created_at?: string
          decoder?: number
          flow?: Json | null
          records?: NonNullable<Json>
          signature?: string
          wallet?: string
        }
        Relationships: []
      }
      verified_wallets: {
        Row: {
          privy_user_id: string
          verified_at: string
          wallet: string
        }
        ComputedFields: never
        Insert: {
          privy_user_id: string
          verified_at?: string
          wallet: string
        }
        Update: {
          privy_user_id?: string
          verified_at?: string
          wallet?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      journey_analytics_summary: {
        Args: Record<PropertyKey, never>
        Returns: {
          accounts: number
          cohort: string
          completed: number
          deposit_cards: number
          verified_deposits: number
        }[]
      }
      predict_paper_auto_budget: {
        Args: { p_since: string; p_user: string }
        Returns: {
          plays: number
          pnl_micro: number
          sales: number
        }[]
      }
      predict_paper_auto_budget_windows: {
        Args: { p_since: string; p_user: string }
        Returns: {
          plays: number
          pnl_micro: number
          round_window: string
          sales: number
        }[]
      }
      predict_paper_auto_summary: {
        Args: { p_since: string; p_user: string }
        Returns: {
          plays: number
          pnl_micro: number
        }[]
      }
      predict_paper_budget_fundings_summary: {
        Args: { p_user: string }
        Returns: {
          last_at: string
          last_micro: number
          times: number
          total_micro: number
        }[]
      }
      predict_round_btc_append: {
        Args: { p_context: Json; p_market: string }
        Returns: undefined
      }
      predict_round_btc_volume_append: {
        Args: { p_market: string; p_volume: Json }
        Returns: undefined
      }
      predict_round_flow_append: {
        Args: { p_flow: Json; p_market: string }
        Returns: undefined
      }
      predict_round_log_append: {
        Args: {
          p_asset: string
          p_close: string
          p_event: string
          p_market: string
          p_open: string
          p_points: Json
          p_volume: number
          p_window: string
        }
        Returns: undefined
      }
      record_journey_observation: {
        Args: {
          p_completed?: boolean
          p_guided?: boolean
          p_moment: string
          p_source?: string
          p_user: string
        }
        Returns: undefined
      }
      redeem_affiliate_upgrade: {
        Args: { _code: string; _privy_user_id: string }
        Returns: number
      }
      vault_gift_protected_reserve_micro: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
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
