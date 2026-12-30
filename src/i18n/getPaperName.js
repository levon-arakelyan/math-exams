/** The name of a test for teachers: "Կամավոր ատեստավորում, 2026 թ.", or "Թեստ 1" if it was created */
export const getPaperName = (t, test) =>
  t(test.isCreated ? 'tests.created.name' : 'atestavorum.name', test);
