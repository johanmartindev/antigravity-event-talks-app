#!/bin/bash
set -xe

ZSHRC="/home/vscode/.zshrc"
ZSHRC_MARKER="# >>> devcontainer managed block >>>"

# Write zshrc managed block once (idempotent)
if ! grep -qF "$ZSHRC_MARKER" "$ZSHRC" 2>/dev/null; then
  cat >> "$ZSHRC" <<'ZSHRC_BLOCK'
# >>> devcontainer managed block >>>
alias test-branch="git checkout main && git restore . && git gone && git branch -d test-branch && gco -b test-branch && bundle && rails db:create && rails db:migrate && git restore ."
alias routes="rails routes | fzf -e"
ZSH_THEME="random"
ENABLE_CORRECTION="true"
COMPLETION_WAITING_DOTS="true"
HIST_STAMPS="mm/dd/yyyy"
plugins=(git emoji gh tmux z vi-mode nvm jsontools gem)
eval "$(mise activate zsh)"
# <<< devcontainer managed block <<<
ZSHRC_BLOCK
fi

# Set up non-interactive sessions (idempotent)
if ! grep -qF 'mise activate zsh --shims' ~/.zprofile 2>/dev/null; then
  echo 'eval "$(mise activate zsh --shims)"' >> ~/.zprofile
fi

gh config set git_protocol ssh --host github.com
gh config set pager delta
exit
