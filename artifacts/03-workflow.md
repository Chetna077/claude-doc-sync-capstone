# 4. Workflow

```mermaid
flowchart LR
  J[Jira story] --> P[/run-pipeline JIRA-ID/] --> M{{master-sdlc}}
  M --> S1[1 requirements] --> S2[2 architecture] --> S3[3 design review] --> S4[4 plan]
  S4 --> S5[5 implement] --> S6[6 code review] --> S7[7 verify] --> S8[8 PR draft] --> S9[9 output report]
  H((Human: approve, change or stop)) -.-> S1 & S2 & S3 & S4 & S5 & S6 & S7 & S8 & S9
  S9 --> O[output/JIRA-ID/ 00 to 09 + logs]
```

Order and gate come from `.claude/config/pipeline.yml`. The result of a run is stored in `output/<JIRA-ID>/`.
