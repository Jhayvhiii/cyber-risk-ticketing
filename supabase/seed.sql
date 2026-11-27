-- ============================================================================
-- CyberRisk TMS - Optional Admin Promotion & Sample Seed Data
-- Run this AFTER you have registered at least one user via Supabase Auth
-- (Authentication -> Users -> Add user, or via register.html).
-- ============================================================================

-- 1. Promote your Admin account (palitan ng email ng admin account mo)
UPDATE public.profiles
SET role = 'ADMIN'
WHERE email = 'admin@cyberrisk.io';

-- 2. Insert sample tickets linked to the first registered user
DO $$
DECLARE
    v_user_id UUID;
BEGIN
    SELECT id INTO v_user_id FROM public.profiles ORDER BY created_at ASC LIMIT 1;

    IF v_user_id IS NOT NULL THEN
        INSERT INTO public.tickets (title, description, severity, status, department, ph_compliance, created_by, sla_breached)
        VALUES
            (
                'SQL Injection vulnerability in auth module',
                'Critical SQL injection vulnerability found in login endpoint at https://portal.metrofin.ph/login (source IP 203.177.45.12) that allows authentication bypass and customer data exposure. Reference CVE-2026-1042.',
                'URGENT', 'OPEN', 'Banking & Financial Services', 'DPA', v_user_id, TRUE
            ),
            (
                'MFA enforcement required for all admin accounts',
                'Implement multi-factor authentication across all admin accounts to prevent credential stuffing and unauthorized access.',
                'HIGH', 'IN_PROGRESS', 'Banking & Financial Services', 'BSP', v_user_id, FALSE
            ),
            (
                'Phishing campaign targeting employee email accounts',
                'Suspicious phishing emails reported from support-verify@fake-portal.xyz attempting credential harvesting under RA 10175.',
                'URGENT', 'OPEN', 'Healthcare / Pharma', 'RA10175', v_user_id, FALSE
            ),
            (
                'WAF rule update needed for XSS protection',
                'Update WAF rules for new cross-site scripting threat patterns detected in the last 24 hours.',
                'NORMAL', 'IN_PROGRESS', 'DICT - Department of Information and Communications Technology', 'DICT', v_user_id, FALSE
            ),
            (
                'SSL certificate expiring on patient portal',
                'SSL/TLS certificate expires in 30 days. Need renewal and deployment to maintain DPA data encryption compliance.',
                'LOW', 'RESOLVED', 'Healthcare / Pharma', 'DPA', v_user_id, FALSE
            );
    END IF;
END $$;
