FROM mcr.microsoft.com/devcontainers/base:debian
ENV RAILS_DEVELOPMENT_HOSTS=".githubpreview.dev"

LABEL build.step.local=setup_local
RUN apt-get update \
    && apt-get upgrade -y \
    && export DEBIAN_FRONTEND=noninteractive \
    && apt-get install -y --no-install-recommends curl ca-certificates
RUN apt-get update \
    && apt-get upgrade -y \
    && apt-get -y install --no-install-recommends \
    bat \
    bubblewrap \
    build-essential \
    curl \
    fd-find \
    fonts-firacode \
    fonts-powerline \
    fzf \
    git-extras \
    gnupg2 \
    golang \
    gpg \
    httpie \
    jq \
    libffi-dev \
    libssl-dev \
    libyaml-dev \
    neovim \
    ripgrep \
    shellcheck \
    sudo \
    tmux \
    universal-ctags \
    unzip \
    vim \
    wget \
    xz-utils \
    yq \
    zlib1g-dev

LABEL build.step.1password=install_1password
# Add 1password support
RUN curl -sS https://downloads.1password.com/linux/keys/1password.asc | \
    sudo gpg --dearmor --output /usr/share/keyrings/1password-archive-keyring.gpg \
    && echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/1password-archive-keyring.gpg] https://downloads.1password.com/linux/debian/$(dpkg --print-architecture) stable main" | sudo tee /etc/apt/sources.list.d/1password.list \
    && sudo mkdir -p /etc/debsig/policies/AC2D62742012EA22/ && curl -sS https://downloads.1password.com/linux/debian/debsig/1password.pol | \
    sudo tee /etc/debsig/policies/AC2D62742012EA22/1password.pol \
    && sudo mkdir -p /usr/share/debsig/keyrings/AC2D62742012EA22 \
    && curl -sS https://downloads.1password.com/linux/keys/1password.asc | \
    sudo gpg --dearmor --output /usr/share/debsig/keyrings/AC2D62742012EA22/debsig.gpg \
    && sudo apt update && sudo apt install 1password-cli \
    && op --version

LABEL build.step.git-delta=build_delta
ARG DELTA_VERSION=0.18.2
RUN set -eux; \
    ARCH=$(dpkg --print-architecture); \
    wget -q https://github.com/dandavison/delta/releases/download/${DELTA_VERSION}/git-delta_${DELTA_VERSION}_${ARCH}.deb -O /tmp/git-delta.deb && \
    sudo dpkg -i /tmp/git-delta.deb && \
    rm /tmp/git-delta.deb || echo "git-delta installation failed, continuing..."

LABEL build.step.git-tools=build_git_tools
RUN set -eux; \
    LAZYGIT_VERSION=$(curl -s "https://api.github.com/repos/jesseduffield/lazygit/releases/latest" | grep -Po '"tag_name": *"v\K[^"]*') && \
    ARCH=$(dpkg --print-architecture) && \
    curl -fsSLo /tmp/lazygit.tar.gz "https://github.com/jesseduffield/lazygit/releases/download/v${LAZYGIT_VERSION}/lazygit_${LAZYGIT_VERSION}_Linux_${ARCH}.tar.gz" && \
    tar -xf /tmp/lazygit.tar.gz -C /tmp lazygit && \
    sudo install /tmp/lazygit /usr/local/bin/ && \
    rm -rf /tmp/lazygit.tar.gz /tmp/lazygit

LABEL build.step.misenplace=install_misenplace
RUN su vscode -c "curl https://mise.jdx.dev/install.sh | sh" 2>&1
RUN su vscode -c "echo 'eval \"\$(~/.local/bin/mise activate zsh)\"' >> ~/.zshrc" 2>&1

LABEL build.step.cleanup=build_cleanup
RUN sudo apt-get autoremove -y && apt-get clean -y \
    && rm -rf /var/lib/apt/lists/*

LABEL build.step.antigravity-cli=install_antigravity_cli
RUN curl -fsSL https://antigravity.google/cli/install.sh | bash