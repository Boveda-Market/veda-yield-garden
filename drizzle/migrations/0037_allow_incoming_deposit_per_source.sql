DROP INDEX public.incoming_deposits_active_wallet;
CREATE UNIQUE INDEX incoming_deposits_active_wallet_source ON public.incoming_deposits (privy_user_id, wallet, source) WHERE closed = false;