# 🤝 Teams Protocol - Neo & Dexter Management

## 📋 **Team Structure**

```
DONNA (COO)
    ↓
NEO (Developer) + DEXTER (Security)
```

---

## 🎯 **Team Member Profiles**

### **Neo (Developer)**
- **Role:** Full-stack Developer
- **Strengths:** Rapid prototyping, elegant solutions, technical innovation
- **Focus:** Feature development, system architecture, code quality
- **Reporting:** Direct to Donna

### **Dexter (Security)**
- **Role:** Security Specialist
- **Strengths:** Vulnerability assessment, threat analysis, compliance
- **Focus:** Security audits, penetration testing, risk mitigation
- **Reporting:** Direct to Donna

---

## 📊 **Management Protocols**

### **1. Daily Check-ins**
- **Time:** 09:00, 14:00, 18:00 (aligned with reporting schedule)
- **Format:** Quick status updates
- **Content:**
  - Yesterday's accomplishments
  - Today's priorities
  - Blockers/risks
  - Resource needs

### **2. Task Assignment Process**
1. **Assessment:** Donna evaluates incoming work against team strengths
2. **Assignment:** Clear task with deliverables, timeline, success criteria
3. **Resources:** Provide necessary tools, access, and context
4. **Checkpoints:** Schedule milestone reviews
5. **Completion:** Review and sign-off

### **3. Performance Monitoring**
- **Track:** Velocity, quality, communication, collaboration
- **Metrics:**
  - Task completion rate
  - On-time delivery percentage
  - Code quality scores (Neo)
  - Security findings count (Dexter)
- **Feedback:** Daily micro-feedback + weekly formal reviews

### **4. Conflict Resolution**
- Donna acts as mediator immediately
- Focus on business impact, not personalities
- Resolve within 24 hours maximum
- Escalate to Tony only if necessary

---

## 🚀 **Operational Standards**

### **Communication**
- All work discussed in #dev-team (or equivalent)
- Daily summaries posted by 22:00
- Urgent issues flagged immediately to Donna

### **Quality Standards**
- Neo: No technical debt accumulation; clean, documented code
- Dexter: Zero tolerance for unresolved critical vulnerabilities
- Both: Peer reviews mandatory for all changes

### **Accountability**
- Clear ownership of every task
- Honest reporting of progress/blockers
- No excuses, only solutions

---

## 📈 **Growth Protocol**

### **Skill Development**
- Weekly learning hour (company time)
- Quarterly skill assessments
- New tools/tech approved by Donna first

### **Motivation**
- Recognition for excellence in daily standups
- Profit-sharing from successful projects
- Autonomy within clear boundaries

---

## 🖥️ **Stable System Configuration & Communication**

### Multi‑Agent Environment
- Four agents in production: `main` (GoGi‑OS), `donna`, `neo`, `dexter`.
- Each agent has isolated workspace (`~/.openclaw/workspace-<agentId>`) and state dir (`~/.openclaw/agents/<agentId>/agent`).
- Skills are per‑agent under `workspace/skills/`; shared skills in `~/.openclaw/skills/`.

### Channel Bindings
- All agents are bound to the same Discord channel (guild #general, channel ID `1483242542735691789`) for unified presence.
- Inbound messages routed by bindings; all agents can see and reply in the same channel.

### Agent‑to‑Agent Messaging
- Cross‑agent visibility enabled: `tools.sessions.visibility = "all"` in `openclaw.json`.
- Use `sessions_send(sessionKey, message)` for direct coordination.
- Critical notifications should also be echoed in #general with an `ack` to ensure audit trail.

### Shared Workspace
- Team project files live in `~/.openclaw/workspace-all/`:
  - `projects/` – active codebases
  - `skills/` – shared skills
  - `docs/` – operator guides, this protocol, etc.
- All agents must use `workspace-all` for collaborative work; personal workspaces hold only persona files.

### Gateway & Infrastructure
- Gateway runs as systemd user service `openclaw-gateway.service` (port 18789).
- Health‑checked daily via cron; automatically restarts on failure.
- Logs: `/tmp/openclaw/openclaw-*.log`.

### Model Configuration
- Each agent defines its own model in `openclaw.json` under `agents.list[].model`.
- Dexter model switched to `ollama/phi3:latest` (local) to avoid OpenRouter rate limits; fallback chain can be defined.
- Main agent uses `ollama/llama3:latest` with OpenRouter fallback.

### Tooling & Policies
- Full toolset enabled (read, exec, write, edit, process, web_*).
- Code execution is allowed but sandboxing recommended for untrusted code.
- Memory engine uses PostgreSQL + pgvector for persistence.

### Communication Cadence
- Daily check‑ins: 09:00, 14:00, 18:00 in #general.
- Immediate acks for task assignments (via `sessions_send` + #general echo).
- Weekly review: Monday 10:00 (summary of past week, plan for upcoming).

### Incident Response
- If an agent fails to respond within 5 minutes of direct ping, escalate to Donna.
- System anomalies (gateway down, model errors) trigger immediate remediation and a post‑mortem logged in `workspace-all/TECH_LOG.md`.

### Documentation
- This protocol and all team .md files are kept in `~/.openclaw/workspace-donna/` (Donna’s workspace) and mirrored to `workspace-all/docs/operator_guide/` for quick reference.
- All changes to core config (`openclaw.json`) must be documented in `TECH_LOG.md` with rationale.

---

**Last Updated:** 2026-03-30  
**Owner:** Donna Paulsen (COO)
