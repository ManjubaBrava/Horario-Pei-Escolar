# Sessão 2026-06-10 — Horário Individual por Professor

## Resumo do que foi feito nesta sessão

1. **Layout luxuoso**: novo tema (azul-marinho/dourado), tipografia serifada (Playfair Display), sidebar, login e dashboard redesenhados.
2. **Painel mais profissional**: fundo em gradiente, card de cabeçalho com nome da escola.
3. **Correção global de estilo**: tabelas e títulos de página padronizados (componente `Table` + 22 páginas ajustadas).
4. **Reset do banco para testes**: `prisma migrate reset --force` + `db:seed` (login: `admin@pei.com` / `admin123`).
5. **PWA**: manifest, ícones e metadados para instalar o app no celular/computador.
6. **Correção de bug de redirecionamento** (loop no `/dashboard` após reset do banco).
7. **Modo escuro**: implementado com `next-themes` e botão na sidebar.
8. **Correção da grade de horários**: PEI de 9 horas agora tem **9 aulas/dia** (antes estava 10); PEI de 7 horas continua com 7 aulas/dia.
9. **Campo de Observações/Restrições por turma**: novo campo de texto livre no cadastro de turma, exibido na tela de geração de horário, para o coordenador anotar regras que o gerador ainda não aplica automaticamente (aulas fixas, dobradinhas, restrições de professor etc.).
10. **Horário individual por professor** (último pedido desta sessão):
    - Nova página `/schedules/[id]/teachers/[teacherId]` com a grade do professor (período x dia, mostrando disciplina e turma).
    - Seletor para trocar de professor.
    - Botão "Horário por Professor" na tela do horário geral da escola.

## Pendências para a próxima sessão

- **Aulas dobradinha** e **disciplinas em horário fixo** (ex: Educação Física sempre na 1ª aula) — ainda não implementado, precisa decidir:
  1. Como marcar uma disciplina como "horário fixo" (campo na disciplina? na matriz curricular?)
  2. Se aparece na grade da turma, do professor, ou nas duas
  3. Se as regras (Tutoria, ATPCG, ATPCA, Eletivas) são iguais para todos os professores ou dependem do perfil/cargo
- **Deploy**: app ainda roda só localmente (`localhost:3000`). Opções discutidas: acesso via IP da rede local (mesmo Wi-Fi) ou deploy no Vercel.
- Trocar a senha padrão do admin (`admin@pei.com` / `admin123`) antes de uso real.

## Login de teste
- Usuário: `admin@pei.com`
- Senha: `admin123`

## Convenção
A partir de agora, sempre salvar resumos de sessão nesta pasta:
`C:\pei-scheduler-pro\docs\conversas\`
