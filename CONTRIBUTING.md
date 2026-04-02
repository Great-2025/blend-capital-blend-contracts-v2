# Contributing to Blend Protocol

Thank you for your interest in contributing to Blend Protocol! This document provides guidelines and information for contributors.

## 🎯 How to Contribute

### Ways to Contribute

1. **Code Contributions**: Fix bugs, implement features, improve performance
2. **Documentation**: Improve docs, add examples, fix typos
3. **Testing**: Write tests, improve test coverage
4. **Community**: Help others, share feedback, report issues
5. **Design**: UI/UX improvements, visual assets

### Getting Started

1. **Fork the Repository**
   ```bash
   # Fork on GitHub, then clone your fork
   git clone https://github.com/YOUR_USERNAME/blend-protocol-stellar.git
   cd blend-protocol-stellar
   ```

2. **Set Up Development Environment**
   ```bash
   # Install dependencies
   npm install
   
   # Set up pre-commit hooks
   npm run setup
   ```

3. **Create a Branch**
   ```bash
   git checkout -b feature/your-feature-name
   # or
   git checkout -b fix/your-bug-fix
   ```

## 📝 Development Guidelines

### Code Style

- Use **ESLint** for linting: `npm run lint`
- Use **Prettier** for formatting: `npm run format`
- Follow JavaScript Standard Style
- Write descriptive commit messages

### Smart Contract Development

- Use Rust for Soroban contracts
- Follow Rust best practices
- Include comprehensive tests
- Document all public functions
- Consider gas optimization

### Testing

- Write unit tests for all new features
- Aim for >80% code coverage
- Test edge cases and error conditions
- Integration tests for contract interactions

```bash
# Run tests
npm run test

# Run tests with coverage
npm run test:coverage
```

## 🔄 Pull Request Process

### Before Submitting

1. **Run Tests**: Ensure all tests pass
2. **Lint Code**: Fix any linting issues
3. **Update Docs**: Update relevant documentation
4. **Commit Messages**: Use clear, descriptive messages

### PR Template

When submitting a PR, include:

- **Description**: What changes and why
- **Testing**: How you tested the changes
- **Screenshots**: If applicable (UI changes)
- **Breaking Changes**: Any breaking changes
- **Checklist**: Confirm you've completed the checklist

### Review Process

1. **Automated Checks**: CI/CD pipeline runs
2. **Code Review**: Maintainers review your code
3. **Testing**: Additional testing if needed
4. **Merge**: Once approved, PR is merged

## 🏷️ Issue Labels

We use labels to categorize issues:

- `good first issue`: Great for newcomers
- `help wanted`: Community contributions welcome
- `bug`: Bug reports
- `enhancement`: Feature requests
- `documentation`: Documentation improvements
- `security`: Security-related issues
- `priority: high`: High priority issues

## 🐛 Reporting Issues

### Bug Reports

Use the [Bug Report template](.github/ISSUE_TEMPLATE/bug_report.md) and include:

- Clear description of the bug
- Steps to reproduce
- Expected vs actual behavior
- Environment details
- Screenshots if applicable

### Feature Requests

Use the [Feature Request template](.github/ISSUE_TEMPLATE/feature_request.md) and include:

- Problem you're trying to solve
- Proposed solution
- Alternatives considered
- Additional context

## 🎖️ Recognition

Contributors are recognized in several ways:

- **Contributors List**: Listed in README.md
- **Release Notes**: Mentioned in release notes
- **Community**: Shout-outs in Discord
- **Swag**: Contributors may receive project swag
- **Roles**: Active contributors may get maintainership

## 📜 Code of Conduct

### Our Pledge

We are committed to making participation in our project a harassment-free experience for everyone, regardless of:

- Age, body size, disability, ethnicity, gender identity
- Level of experience, education, socioeconomic status
- Nationality, personal appearance, race, religion
- Sexual identity and orientation

### Our Standards

**Positive Behavior:**
- Using welcoming and inclusive language
- Being respectful of differing viewpoints
- Gracefully accepting constructive criticism
- Focusing on what is best for the community
- Showing empathy towards other community members

**Unacceptable Behavior:**
- Harassment, trolling, or derogatory comments
- Personal attacks or political discussions
- Publishing private information without consent
- Any other conduct which could reasonably be considered inappropriate

### Enforcement

Project maintainers have the right and responsibility to remove, edit, or reject comments, commits, code, wiki edits, issues, and other contributions that are not aligned with this Code of Conduct.

## 🆘 Getting Help

If you need help:

1. **Documentation**: Check [docs/](docs/) folder
2. **Issues**: Search existing issues
3. **Discord**: Join our [Discord community](https://discord.gg/RJgkrzQB)
4. **Maintainers**: Tag maintainers in issues

## 📧 Contact

- **Maintainers**: @blend-capital/maintainers
- **Security**: security@blend.capital
- **General**: hello@blend.capital

---

Thank you for contributing to Blend Protocol! 🚀
