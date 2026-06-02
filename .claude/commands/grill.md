# Grill — Stress-Test a Plan

Challenge a plan, design, or approach before implementation. Find flaws early when they're cheap to fix.

## Protocol

Ask the user what they want to grill (a plan, a design, an architecture, a feature spec). Then systematically challenge it:

### Round 1: Assumptions
- What assumptions are we making?
- Which ones are untested or risky?
- What happens if each assumption is wrong?

### Round 2: Edge Cases
- What are the boundary conditions?
- What happens with empty input, null values, extreme scale?
- What happens when external dependencies fail?

### Round 3: Alternatives
- Is there a simpler way to achieve the same goal?
- What would a 10x simpler version look like?
- What are we overengineering?

### Round 4: Risks
- What could go wrong in production?
- What's the blast radius if this breaks?
- How do we roll back?
- What's the monitoring/alerting plan?

### Round 5: Verdict

```
## Grill Results

### Strengths
- What holds up under scrutiny

### Weaknesses Found
- [severity] Issue — Impact — Suggested mitigation

### Unanswered Questions
- Questions that need answers before proceeding

### Verdict: PROCEED / REVISE / RETHINK
```

## Rules
- Be genuinely adversarial, not rubber-stamp positive.
- Propose concrete alternatives, not just criticism.
- If the plan is solid, say so quickly. Don't invent problems.
