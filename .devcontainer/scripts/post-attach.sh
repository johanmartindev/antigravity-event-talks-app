#!/bin/bash
set -xe
export GPG_TTY=$(tty)
if git config --global gpg.ssh.program; then
  echo "Unsetting gpg.ssh.program"
  git config --global --unset gpg.ssh.program
  git config --global gpg.ssh.allowedSignersFile ~/.ssh/allowed_signers
fi
exit
