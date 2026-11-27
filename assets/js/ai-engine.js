/**
 * AI Threat Analysis Engine for CyberRisk TMS (JavaScript Port)
 * Replaces includes/ai-analysis.php
 */

class AIThreatAnalyzer {
    constructor() {
        this.threatPatterns = {
            CRITICAL: [
                'sql injection', 'sqli', 'rce', 'remote code execution', 'zero-day', '0-day',
                'ransomware', 'data breach', 'data leak', 'exfiltration', 'root access',
                'privilege escalation', 'authentication bypass', 'arbitrary code',
                'deserialization', 'buffer overflow', 'path traversal', 'command injection'
            ],
            HIGH: [
                'xss', 'cross-site scripting', 'csrf', 'ssrf', 'xxe', 'xml external entity',
                'lfi', 'rfi', 'file inclusion', 'directory traversal', 'open redirect',
                'weak password', 'default credentials', 'unpatched', 'outdated',
                'misconfiguration', 'exposed', 'unauthorized access', 'malware',
                'phishing', 'social engineering', 'credential stuffing'
            ],
            MEDIUM: [
                'ssl', 'tls', 'certificate', 'encryption', 'weak cipher', 'http',
                'information disclosure', 'verbose error', 'debug', 'logging',
                'session', 'cookie', 'cors', 'security header', 'waf', 'firewall'
            ],
            LOW: [
                'best practice', 'hardening', 'policy', 'documentation', 'training',
                'awareness', 'review', 'audit', 'assessment', 'scan', 'reconnaissance'
            ]
        };

        this.mitreMapping = {
            'sql injection': ['T1190', 'Exploit Public-Facing Application'],
            'sqli': ['T1190', 'Exploit Public-Facing Application'],
            'xss': ['T1059.007', 'JavaScript/JScript'],
            'cross-site scripting': ['T1059.007', 'JavaScript/JScript'],
            'phishing': ['T1566', 'Phishing'],
            'ransomware': ['T1486', 'Data Encrypted for Impact'],
            'malware': ['T1204', 'User Execution'],
            'brute force': ['T1110', 'Brute Force'],
            'credential stuffing': ['T1110.004', 'Credential Stuffing'],
            'privilege escalation': ['T1068', 'Exploitation for Privilege Escalation'],
            'lateral movement': ['T1210', 'Exploitation of Remote Services'],
            'data exfiltration': ['T1041', 'Exfiltration Over C2 Channel'],
            'c2': ['T1071', 'Application Layer Protocol'],
            'command and control': ['T1071', 'Application Layer Protocol'],
            'ddos': ['T1498', 'Network Denial of Service'],
            'denial of service': ['T1499', 'Endpoint Denial of Service'],
            'dns': ['T1071.004', 'DNS'],
            'encryption': ['T1486', 'Data Encrypted for Impact'],
            'waf bypass': ['T1211', 'Exploitation for Defense Evasion'],
            'unauthorized access': ['T1078', 'Valid Accounts']
        };

        this.complianceImpact = {
            CRITICAL: {
                DPA: 'Personal data breach notification required within 72 hours (NPC Circular 16-03)',
                RA10175: 'Report to NBI-CCD and PNP-ACG immediately',
                BSP: 'Notify BSP within 24 hours per MORB Section 149'
            },
            HIGH: {
                DPA: 'Assess data impact; potential NPC notification',
                RA10175: 'Evaluate for cybercrime reporting requirements',
                BSP: 'Document incident; assess reporting threshold'
            },
            MEDIUM: {
                DPA: 'Internal logging; monitor for escalation',
                RA10175: 'Document in incident register',
                BSP: 'Standard incident documentation'
            },
            LOW: {
                DPA: 'Best practice improvement',
                RA10175: 'No immediate action required',
                BSP: 'Continuous improvement opportunity'
            }
        };

        this.recommendations = {
            CRITICAL: {
                immediate: [
                    'Isolate affected systems immediately',
                    'Engage incident response team',
                    'Preserve forensic evidence',
                    'Notify CISO and executive team',
                    'Activate emergency response plan'
                ],
                short_term: [
                    'Conduct full forensic investigation',
                    'Patch vulnerability immediately',
                    'Review all access logs',
                    'Implement temporary mitigations'
                ],
                long_term: [
                    'Root cause analysis',
                    'Security architecture review',
                    'Penetration testing',
                    'Security awareness update'
                ]
            },
            HIGH: {
                immediate: [
                    'Assess scope of impact',
                    'Implement compensating controls',
                    'Increase monitoring',
                    'Document findings'
                ],
                short_term: [
                    'Schedule remediation',
                    'Update security policies',
                    'Team briefing on threat'
                ],
                long_term: [
                    'Vulnerability management review',
                    'Control effectiveness assessment'
                ]
            },
            MEDIUM: {
                immediate: ['Log and track issue', 'Assign to appropriate team'],
                short_term: ['Plan remediation in next cycle', 'Review related controls'],
                long_term: ['Include in security roadmap']
            },
            LOW: {
                immediate: ['Document for tracking'],
                short_term: ['Schedule for review'],
                long_term: ['Consider for continuous improvement']
            }
        };
    }

    normalizeSeverity(sev) {
        if (sev === 'URGENT') return 'CRITICAL';
        if (sev === 'NORMAL') return 'MEDIUM';
        return sev || 'MEDIUM';
    }

    analyzeTicket(ticket) {
        const title = (ticket.title || '').toLowerCase();
        const description = (ticket.description || '').toLowerCase();
        const fullText = `${title} ${description}`;
        const rawText = `${ticket.title || ''} ${ticket.description || ''}`;
        const sev = this.normalizeSeverity(ticket.severity);

        const threatType = this.detectThreatType(fullText);
        const riskScore = this.calculateRiskScore(fullText, ticket, sev);
        const mitreTechniques = this.identifyMITRETechniques(fullText);
        const compliance = this.assessCompliance(sev);
        const recommendations = this.generateRecommendations(sev, threatType);
        const indicators = this.extractIndicators(rawText);

        return {
            ticket_id: ticket.id,
            ticket_title: ticket.title,
            threat_type: threatType,
            risk_score: riskScore,
            risk_level: this.getRiskLevel(riskScore),
            mitre_techniques: mitreTechniques,
            compliance_impact: compliance,
            recommendations,
            indicators,
            confidence: this.calculateConfidence(fullText),
            analysis_timestamp: CyberRiskStore.formatIsoDateTime(new Date().toISOString())
        };
    }

    analyzeAllTickets(tickets) {
        const analyses = [];
        const threatCounts = {};
        const severityDistribution = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0, INFO: 0 };
        let totalRiskScore = 0;
        const allMITRE = {};

        for (const ticket of tickets) {
            const analysis = this.analyzeTicket(ticket);
            analyses.push(analysis);

            const type = analysis.threat_type.primary;
            threatCounts[type] = (threatCounts[type] || 0) + 1;

            const sev = this.normalizeSeverity(ticket.severity);
            if (severityDistribution[sev] !== undefined) {
                severityDistribution[sev]++;
            }

            totalRiskScore += analysis.risk_score;

            for (const tech of analysis.mitre_techniques) {
                allMITRE[tech.id] = tech;
            }
        }

        const sortedThreats = Object.entries(threatCounts).sort((a, b) => b[1] - a[1]);

        return {
            total_tickets: tickets.length,
            analyses,
            threat_distribution: sortedThreats,
            severity_distribution: severityDistribution,
            average_risk_score: tickets.length > 0 ? Math.round((totalRiskScore / tickets.length) * 10) / 10 : 0,
            unique_mitre_techniques: Object.values(allMITRE),
            top_threats: sortedThreats.slice(0, 5),
            analysis_timestamp: CyberRiskStore.formatIsoDateTime(new Date().toISOString())
        };
    }

    getThreatIntelligence(tickets) {
        let criticalOpen = 0;
        let highOpen = 0;
        for (const t of tickets) {
            const sev = this.normalizeSeverity(t.severity);
            if (sev === 'CRITICAL' && (t.status === 'OPEN' || t.status === 'ESCALATED')) {
                criticalOpen++;
            }
            if (sev === 'HIGH' && (t.status === 'OPEN' || t.status === 'IN_PROGRESS')) {
                highOpen++;
            }
        }
        return {
            total_tickets: tickets.length,
            critical_open: criticalOpen,
            high_open: highOpen
        };
    }

    detectThreatType(text) {
        const categories = {
            'Injection Attack': ['sql injection', 'sqli', 'command injection', 'ldap injection', 'xpath injection', 'nosql'],
            'Cross-Site Scripting': ['xss', 'cross-site scripting', 'script injection'],
            'Authentication Issue': ['authentication bypass', 'weak password', 'brute force', 'credential', 'login', 'mfa', '2fa'],
            'Access Control': ['privilege escalation', 'unauthorized access', 'idor', 'broken access', 'permission'],
            'Data Exposure': ['data breach', 'data leak', 'exfiltration', 'information disclosure', 'exposed'],
            'Malware': ['ransomware', 'trojan', 'virus', 'worm', 'malware', 'backdoor', 'rootkit'],
            'Social Engineering': ['phishing', 'social engineering', 'pretexting', 'baiting'],
            'Configuration Issue': ['misconfiguration', 'default credential', 'unpatched', 'outdated', 'exposed service'],
            'Network Attack': ['ddos', 'denial of service', 'mitm', 'man-in-the-middle', 'dns spoofing', 'arp'],
            'Cryptographic Issue': ['ssl', 'tls', 'certificate', 'weak cipher', 'encryption', 'hash'],
            'File Inclusion': ['lfi', 'rfi', 'file inclusion', 'path traversal', 'directory traversal'],
            'Request Forgery': ['csrf', 'ssrf', 'xxe', 'request forgery'],
            'Security Control': ['waf', 'firewall', 'ids', 'ips', 'siem', 'monitoring'],
            'Compliance': ['dpa', 'ra10175', 'bsp', 'dict', 'npc', 'compliance', 'audit']
        };

        const detected = {};
        for (const [category, keywords] of Object.entries(categories)) {
            for (const keyword of keywords) {
                if (text.includes(keyword)) {
                    detected[category] = (detected[category] || 0) + 1;
                }
            }
        }

        const sorted = Object.entries(detected).sort((a, b) => b[1] - a[1]);
        if (!sorted.length) {
            return { primary: 'General Security', all: ['General Security'] };
        }
        return {
            primary: sorted[0][0],
            all: sorted.map(e => e[0]),
            scores: detected
        };
    }

    calculateRiskScore(text, ticket, sev) {
        let score = 0;
        const severityScores = { CRITICAL: 40, HIGH: 30, MEDIUM: 20, LOW: 10, INFO: 5 };
        score += severityScores[sev] ?? 20;

        if (this.threatPatterns.CRITICAL.some(p => text.includes(p))) score += 15;
        if (this.threatPatterns.HIGH.some(p => text.includes(p))) score += 8;

        if (ticket.status === 'OPEN') score += 10;
        if (ticket.status === 'ESCALATED') score += 15;
        if (ticket.sla_breached) score += 10;

        const criticalAssets = ['database', 'admin', 'root', 'production', 'payment', 'customer data', 'pii'];
        if (criticalAssets.some(a => text.includes(a))) score += 5;

        return Math.min(100, Math.max(0, score));
    }

    getRiskLevel(score) {
        if (score >= 80) return { level: 'CRITICAL', color: 'red', label: 'Critical Risk' };
        if (score >= 60) return { level: 'HIGH', color: 'orange', label: 'High Risk' };
        if (score >= 40) return { level: 'MEDIUM', color: 'yellow', label: 'Medium Risk' };
        if (score >= 20) return { level: 'LOW', color: 'cyan', label: 'Low Risk' };
        return { level: 'INFO', color: 'blue', label: 'Informational' };
    }

    identifyMITRETechniques(text) {
        const techniques = [];
        const seen = new Set();
        for (const [keyword, info] of Object.entries(this.mitreMapping)) {
            if (text.includes(keyword) && !seen.has(info[0])) {
                seen.add(info[0]);
                techniques.push({ id: info[0], name: info[1], matched_keyword: keyword });
            }
        }
        return techniques.slice(0, 5);
    }

    assessCompliance(severity) {
        const impact = this.complianceImpact[severity] || this.complianceImpact.MEDIUM;
        return Object.entries(impact).map(([framework, action]) => ({
            framework,
            action,
            urgency: severity === 'CRITICAL' ? 'IMMEDIATE' : (severity === 'HIGH' ? 'URGENT' : 'STANDARD')
        }));
    }

    generateRecommendations(severity, threatType) {
        const base = this.recommendations[severity] || this.recommendations.MEDIUM;
        let threatSpecific = [];
        switch (threatType.primary) {
            case 'Injection Attack':
                threatSpecific = [
                    'Implement input validation and parameterized queries',
                    'Deploy WAF rules for injection patterns',
                    'Review all database access points'
                ];
                break;
            case 'Cross-Site Scripting':
                threatSpecific = [
                    'Implement Content Security Policy (CSP)',
                    'Enable output encoding',
                    'Review client-side validation'
                ];
                break;
            case 'Authentication Issue':
                threatSpecific = [
                    'Enforce MFA for all accounts',
                    'Implement account lockout policies',
                    'Review authentication logs'
                ];
                break;
            case 'Data Exposure':
                threatSpecific = [
                    'Identify and classify exposed data',
                    'Implement data loss prevention (DLP)',
                    'Review data access controls'
                ];
                break;
            case 'Malware':
                threatSpecific = [
                    'Isolate affected systems',
                    'Run full antivirus scan',
                    'Check for persistence mechanisms'
                ];
                break;
        }
        return {
            immediate: [...(base.immediate || []), ...threatSpecific],
            short_term: [...(base.short_term || [])],
            long_term: [...(base.long_term || [])]
        };
    }

    extractIndicators(text) {
        const indicators = {};
        const uniq = arr => [...new Set(arr)];

        const ips = text.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g);
        if (ips) indicators.ip_addresses = uniq(ips);

        const urls = text.match(/https?:\/\/[^\s)]+/g);
        if (urls) indicators.urls = uniq(urls);

        const cves = text.match(/CVE-\d{4}-\d{4,}/gi);
        if (cves) indicators.cve_ids = uniq(cves.map(c => c.toUpperCase()));

        const emails = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g);
        if (emails) indicators.emails = uniq(emails);

        const hashes = text.match(/\b[a-fA-F0-9]{32}\b|\b[a-fA-F0-9]{40}\b|\b[a-fA-F0-9]{64}\b/g);
        if (hashes) indicators.hashes = uniq(hashes);

        return indicators;
    }

    calculateConfidence(text) {
        const allPatterns = [
            ...this.threatPatterns.CRITICAL,
            ...this.threatPatterns.HIGH,
            ...this.threatPatterns.MEDIUM,
            ...this.threatPatterns.LOW
        ];
        const keywordCount = allPatterns.filter(p => text.includes(p)).length;
        const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
        if (keywordCount >= 3 && wordCount >= 20) return 'HIGH';
        if (keywordCount >= 1 && wordCount >= 10) return 'MEDIUM';
        return 'LOW';
    }
}
