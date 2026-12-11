const ESCAPES = { "<": "&lt;", ">": "&gt;", "&": "&amp;" };

// Escaping stops user text from closing its own tag and escaping the data block.
export const tag = (name, value) =>
  `<${name}>${String(value).replace(/[<>&]/g, (c) => ESCAPES[c])}</${name}>`;

export const profileBlock = (p) =>
  `<profile>\n${tag("role", p.role)}\n${tag("experience_level", p.experienceLevel)}\n${tag("topics", p.topics.join(", "))}\n</profile>`;
