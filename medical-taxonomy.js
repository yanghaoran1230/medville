// MedVille World 3.0 — Phase 3 Task 1: Official Medical Vocabulary Taxonomy
// Single source of truth for allowed category IDs (10 core categories)

window.MEDVILLE_TAXONOMY = {
  categories: [
    { id: 'anatomy', en: 'Anatomy', zh: '解剖学' },
    { id: 'physiology', en: 'Physiology', zh: '生理学' },
    { id: 'pathology', en: 'Pathology', zh: '病理学' },
    { id: 'pharmacology', en: 'Pharmacology', zh: '药理学' },
    { id: 'clinical-symptoms', en: 'Clinical Symptoms', zh: '临床症状' },
    { id: 'emergency-medicine', en: 'Emergency Medicine', zh: '急诊医学' },
    { id: 'nursing', en: 'Nursing', zh: '护理学' },
    { id: 'clinical-procedures', en: 'Clinical Procedures', zh: '临床操作' },
    { id: 'clinical-communication', en: 'Clinical Communication', zh: '临床沟通' },
    { id: 'medical-diagnostics', en: 'Medical Diagnostics', zh: '医学诊断与检查' }
  ],
  difficulties: ['beginner', 'elementary', 'intermediate', 'upper-intermediate', 'advanced'],
  reviewStatuses: ['draft', 'language_reviewed', 'medical_reviewed', 'approved']
};
