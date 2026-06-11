# Sessão 2026-06-11 — Deploy em Produção e Correções

## Resumo do que foi feito nesta sessão

1. **Deploy em produção**:
   - Banco criado no **Supabase** (projeto `pei-scheduler-pro`, id `cnvzusblpsvwwgddrvfg`, região `sa-east-1`).
   - App publicado na **Vercel**: https://pei-scheduler-pro.vercel.app
   - Repositório criado no **GitHub**: https://github.com/ManjubaBrava/Horario-Pei-Escolar (branch `main`, conectado à Vercel — push = deploy automático).
   - `package.json`: build alterado para `prisma generate && next build`.

2. **Senha do admin trocada** por segurança:
   - Login: `admin@pei.com`
   - Senha: `MMkMcTGG2iFAtmbZ`

3. **Instruções de PWA**: como instalar o app como ícone no celular/computador (Android, iOS, Desktop).

4. **Bug crítico de login em produção** ("Email ou senha inválidos"):
   - Causa raiz: o host direto do banco (`db.cnvzusblpsvwwgddrvfg.supabase.co`) é **IPv6-only**, e as funções serverless da Vercel não conseguem alcançá-lo.
   - Solução: usar o **pooler Supavisor** do Supabase (`aws-1-sa-east-1.pooler.supabase.com`), que é IPv4.
   - Atenção: `aws-0-sa-east-1` retorna erro "tenant/user not found" — usar sempre `aws-1`.

5. **Bug crítico no /dashboard** (erro 500, `EMAXCONNSESSION`):
   - Causa: pooler em "session mode" (porta 5432) só permite 15 conexões simultâneas; cada função serverless abria seu próprio pool e esgotava o limite.
   - Solução: trocar para porta **6543 (transaction mode)**, que multiplexa conexões, e limitar o pool do Prisma a `max: 1` em `src/infrastructure/database/prisma.ts`.
   - DATABASE_URL final: `postgresql://app_user.cnvzusblpsvwwgddrvfg:PeiScheduler2026Prod@aws-1-sa-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true`

6. **Renomeação do app**: de "PEI Scheduler Pro" para **"Gerador de Horários PEI"** (nome mais claro em português), atualizado em:
   - `src/app/layout.tsx` (título, metadata)
   - `src/app/manifest.ts` (PWA)
   - `src/app/login/page.tsx`
   - `src/app/(dashboard)/layout.tsx` (sidebar)

7. **Conversa sobre comercialização**: discutidas faixas de preço (venda única R$ 3.000–8.000, ou SaaS R$ 50–150/mês por escola). Usuário decidiu pensar com calma — sem ação imediata.

## Status final
- App **em produção e funcional**: https://pei-scheduler-pro.vercel.app
- Login e dashboard testados e funcionando (HTTP 200).
- Login: `admin@pei.com` / `MMkMcTGG2iFAtmbZ`

## Pendências para a próxima sessão
- **Aulas dobradinha** e **disciplinas em horário fixo** (ex: Educação Física sempre na 1ª aula) — ainda não implementado.
- Decidir sobre modelo de comercialização (venda única vs. SaaS), se o usuário quiser seguir adiante.
- Possível tela de "Planos"/paywall, caso vire SaaS.

## Convenção
Resumos de sessão sempre salvos em:
`C:\pei-scheduler-pro\docs\conversas\`
