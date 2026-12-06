export function formatUser(user, includeEmail = false) {
  const { profile, skills, email, passwordHash, ...account } = user;
  return {
    ...account,
    ...(includeEmail ? { email } : {}),
    bio: profile?.bio || "",
    avatarUrl: profile?.avatarUrl || "",
    location: profile?.location || "",
    githubUrl: profile?.githubUrl || "",
    linkedinUrl: profile?.linkedinUrl || "",
    portfolioUrl: profile?.portfolioUrl || "",
    availability: profile?.availability || "OPEN_TO_COLLABORATION",
    skills: skills.map(({ skill }) => skill),
  };
}
