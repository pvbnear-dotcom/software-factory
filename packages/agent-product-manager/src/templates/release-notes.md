# Release Notes: {{productName}} v{{version}}

**Data de Release:** {{releaseDate}}
**Tipo:** {{releaseType | upper}} ({{#if (eq releaseType "major")}}Breaking changes{{/if}}{{#if (eq releaseType "minor")}}New features{{/if}}{{#if (eq releaseType "patch")}}Bug fixes{{/if}}{{#if (eq releaseType "hotfix")}}Critical fix{{/if}})
**Projeto:** {{projectId}}
**Autor:** Product Manager Agent

---

## 🎯 Destaques da Release

{{#each highlights}}
- {{this}}
{{/each}}

---

## ✨ Novas Features

{{#each newFeatures}}
### {{feature}}
**Descrição:** {{description}}
**Valor para o Usuário:** {{userValue}}
{{#if screenshots}}
**Screenshots:**
{{#each screenshots}}
![{{@key}}]({{this}})
{{/each}}
{{/if}}

---
{{/each}}

{{#unless newFeatures.length}}
*Nenhuma nova feature nesta release.*
{{/unless}}

---

## 🔧 Melhorias

{{#each improvements}}
### {{area}}
{{description}}
**Impacto:** {{impact}}

---
{{/each}}

{{#unless improvements.length}}
*Nenhuma melhoria nesta release.*
{{/unless}}

---

## 🐛 Bug Fixes

{{#each bugFixes}}
### {{issue}} [{{severity | upper}}]
{{description}}

---
{{/each}}

{{#unless bugFixes.length}}
*Nenhum bug fix nesta release.*
{{/unless}}

---

## ⚠️ Breaking Changes

{{#each breakingChanges}}
### {{change}}
**Guia de Migração:** {{migrationGuide}}

---
{{/each}}

{{#unless breakingChanges.length}}
*Nenhuma breaking change nesta release.*
{{/unless}}

---

## 📦 Deprecations

{{#each deprecated}}
### {{feature}}
**Data de Remoção:** {{removalDate}}
**Alternativa Recomendada:** {{alternative}}

---
{{/each}}

{{#unless deprecated.length}}
*Nenhuma deprecation nesta release.*
{{/unless}}

---

## ❓ Known Issues

{{#each knownIssues}}
### {{issue}}
**Workaround:** {{workaround}}
**ETA Fix:** {{eta}}

---
{{/each}}

{{#unless knownIssues.length}}
*Nenhum known issue reportado.*
{{/unless}}

---

## 📊 Resumo da Release

{{#each notes}}
- **Features Novas:** {{totalFeatures}}
- **Bug Fixes:** {{totalBugFixes}} (Critical: {{criticalBugsFixed}})
- **Breaking Changes:** {{breakingChanges}}
- **Deprecations:** {{deprecatedCount}}
{{/each}}

---

## 🔗 Links Úteis

- **Changelog Completo:** [Link para CHANGELOG.md]
- **Documentação Atualizada:** [Link para docs]
- **Migration Guide:** [Link se breaking changes]
- **Support:** [Link para suporte / Slack channel]

---

## 🙏 Acknowledgments

{{#each acknowledgments}}
- {{this}}
{{/each}}

{{#unless acknowledgments.length}}
*Agradecimentos ao time de engenharia, design, QA, DevOps e stakeholders pelo trabalho nesta release.*
{{/unless}}

---

## 📋 Checklist de Release

- [ ] **Code Freeze** respeitado
- [ ] **QA Sign-off** obtido
- [ ] **Performance Benchmarks** validados
- [ ] **Security Scan** passado
- [ ] **Documentação** atualizada
- [ ] **Migration Guide** publicado (se breaking)
- [ ] **Rollback Plan** documentado e testado
- [ ] **Stakeholders** notificados
- [ ] **Release Notes** publicados (este doc)
- [ ] **Post-release Monitoring** configurado

---

*Release Notes geradas automaticamente pelo Product Manager Agent da Software Factory*
*Formato: Keep a Changelog + Semantic Versioning*
*Data de Geração: {{timestamp}}*