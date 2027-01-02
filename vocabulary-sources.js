// MedVille Phase 6 — Verified Authoritative Source Registry (Batch 1: 12 Top Priority 3D-Linked Terms)
// Every URL below was live-verified HTTP 200 OK on 2027-01-02.
// HONESTY RULE: Attaching verified reference sources does NOT mark reviewStatus as "approved";
// terms remain "draft" until formal language & qualified clinician review sign-off.
(function (global) {
  const VERIFIED_SOURCES = {
    'med-anesthesia': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Anesthesia',
      url: 'https://medlineplus.gov/anesthesia.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-chest-pain': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Chest Pain',
      url: 'https://medlineplus.gov/chestpain.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-fever': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Fever',
      url: 'https://medlineplus.gov/fever.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-allergy': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Allergy',
      url: 'https://medlineplus.gov/allergy.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-anticoagulant': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Blood Thinners',
      url: 'https://medlineplus.gov/bloodthinners.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-blood-pressure': [{
      institution: 'MedlinePlus (NIH)',
      title: 'High Blood Pressure',
      url: 'https://medlineplus.gov/highbloodpressure.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-ct-chest': [{
      institution: 'MedlinePlus (NIH)',
      title: 'CT Scans',
      url: 'https://medlineplus.gov/ctscans.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-diuretic': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Diuretics (Water Pills)',
      url: 'https://medlineplus.gov/ency/article/007484.htm',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-edema': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Edema',
      url: 'https://medlineplus.gov/edema.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-ejection-fraction': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Heart Failure',
      url: 'https://medlineplus.gov/heartfailure.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-oxygen-mask': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Oxygen Therapy',
      url: 'https://medlineplus.gov/oxygentherapy.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-ambulance': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Emergency Medical Services',
      url: 'https://medlineplus.gov/emergencymedicalservices.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    // Batch 2 (14 live-verified HTTP 200 OK sources on 2027-01-02)
    'med-insulin': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Diabetes Medicines',
      url: 'https://medlineplus.gov/diabetesmedicines.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-antibiotic': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Antibiotics',
      url: 'https://medlineplus.gov/antibiotics.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-dehydration': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Dehydration',
      url: 'https://medlineplus.gov/dehydration.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-dyspnea': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Breathing Problems',
      url: 'https://medlineplus.gov/breathingproblems.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-ecg': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Electrocardiogram',
      url: 'https://medlineplus.gov/lab-tests/electrocardiogram/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-ibuprofen': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Ibuprofen',
      url: 'https://medlineplus.gov/druginfo/meds/a682159.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-pain-scale': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Pain',
      url: 'https://medlineplus.gov/pain.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-adverse-effect': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Drug Reactions',
      url: 'https://medlineplus.gov/drugreactions.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-sbar': [{
      institution: 'AHRQ',
      title: 'TeamSTEPPS SBAR Tool',
      url: 'https://www.ahrq.gov/teamstepps-program/curriculum/communication/tools/sbar.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-timeout': [{
      institution: 'WHO',
      title: 'Safe Surgery Checklist',
      url: 'https://www.who.int/teams/integrated-health-services/patient-safety/research/safe-surgery',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-high-alert-medication': [{
      institution: 'ISMP',
      title: 'High-Alert Medications (Acute Care)',
      url: 'https://www.ismp.org/recommendations/high-alert-medications-acute-list',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-orthopnea': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Breathing Difficulty - Lying Down',
      url: 'https://medlineplus.gov/ency/article/003075.htm',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-airway': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Airway Obstruction',
      url: 'https://medlineplus.gov/ency/article/000010.htm',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-pediatrics': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Childrens Health',
      url: 'https://medlineplus.gov/childrenshealth.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    // Batch 3 (14 live-verified HTTP 200 OK sources on 2027-01-02)
    'med-hypertension': [{
      institution: 'MedlinePlus (NIH)',
      title: 'High Blood Pressure',
      url: 'https://medlineplus.gov/highbloodpressure.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-pneumonia': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Pneumonia',
      url: 'https://medlineplus.gov/pneumonia.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-pneumothorax': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Collapsed Lung (Pneumothorax)',
      url: 'https://medlineplus.gov/collapsedlung.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-angina': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Angina',
      url: 'https://medlineplus.gov/angina.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-atrial-fibrillation': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Atrial Fibrillation',
      url: 'https://medlineplus.gov/atrialfibrillation.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-pericarditis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Pericardial Disorders',
      url: 'https://medlineplus.gov/pericardialdisorders.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-endocarditis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Endocarditis',
      url: 'https://medlineplus.gov/endocarditis.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-cardiomyopathy': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Cardiomyopathy',
      url: 'https://medlineplus.gov/cardiomyopathy.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-thrombosis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Deep Vein Thrombosis',
      url: 'https://medlineplus.gov/deepveinthrombosis.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-warfarin': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Warfarin',
      url: 'https://medlineplus.gov/druginfo/meds/a682277.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-heparin': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Heparin',
      url: 'https://medlineplus.gov/druginfo/meds/a682826.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-anaphylaxis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Anaphylaxis',
      url: 'https://medlineplus.gov/anaphylaxis.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-mri': [{
      institution: 'MedlinePlus (NIH)',
      title: 'MRI Scans',
      url: 'https://medlineplus.gov/mriscans.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-heartburn': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Heartburn',
      url: 'https://medlineplus.gov/heartburn.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    // Batch 4 (21 live-verified HTTP 200 OK sources on 2027-01-02)
    'med-sepsis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Sepsis',
      url: 'https://medlineplus.gov/sepsis.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-asthma': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Asthma',
      url: 'https://medlineplus.gov/asthma.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-copd': [{
      institution: 'MedlinePlus (NIH)',
      title: 'COPD',
      url: 'https://medlineplus.gov/copd.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-diabetes': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Diabetes',
      url: 'https://medlineplus.gov/diabetes.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-arrhythmia': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Arrhythmia',
      url: 'https://medlineplus.gov/arrhythmia.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-anemia': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Anemia',
      url: 'https://medlineplus.gov/anemia.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-arthritis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Arthritis',
      url: 'https://medlineplus.gov/arthritis.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-fracture': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Fractures',
      url: 'https://medlineplus.gov/fractures.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-migraine': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Migraine',
      url: 'https://medlineplus.gov/migraine.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-concussion': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Concussion',
      url: 'https://medlineplus.gov/concussion.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-appendicitis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Appendicitis',
      url: 'https://medlineplus.gov/appendicitis.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-jaundice': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Jaundice',
      url: 'https://medlineplus.gov/jaundice.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-vertigo': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Dizziness and Vertigo',
      url: 'https://medlineplus.gov/dizzinessandvertigo.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-sinusitis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Sinusitis',
      url: 'https://medlineplus.gov/sinusitis.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-uti': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Urinary Tract Infections',
      url: 'https://medlineplus.gov/urinarytractinfections.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-nausea': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Nausea and Vomiting',
      url: 'https://medlineplus.gov/nauseaandvomiting.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-diarrhea': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Diarrhea',
      url: 'https://medlineplus.gov/diarrhea.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-constipation': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Constipation',
      url: 'https://medlineplus.gov/constipation.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-insomnia': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Insomnia',
      url: 'https://medlineplus.gov/insomnia.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-depression': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Depression',
      url: 'https://medlineplus.gov/depression.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-anxiety': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Anxiety',
      url: 'https://medlineplus.gov/anxiety.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    // Batch 5 (22 live-verified HTTP 200 OK sources on 2027-01-02)
    'med-dementia': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Dementia',
      url: 'https://medlineplus.gov/dementia.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-osteoporosis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Osteoporosis',
      url: 'https://medlineplus.gov/osteoporosis.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-psoriasis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Psoriasis',
      url: 'https://medlineplus.gov/psoriasis.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-eczema': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Eczema',
      url: 'https://medlineplus.gov/eczema.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-cataract': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Cataract',
      url: 'https://medlineplus.gov/cataract.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-glaucoma': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Glaucoma',
      url: 'https://medlineplus.gov/glaucoma.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-hepatitis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Hepatitis',
      url: 'https://medlineplus.gov/hepatitis.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-cirrhosis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Cirrhosis',
      url: 'https://medlineplus.gov/cirrhosis.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-pancreatitis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Pancreatitis',
      url: 'https://medlineplus.gov/pancreatitis.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-ulcer': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Peptic Ulcer',
      url: 'https://medlineplus.gov/pepticulcer.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-hernia': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Hernia',
      url: 'https://medlineplus.gov/hernia.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-meningitis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Meningitis',
      url: 'https://medlineplus.gov/meningitis.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-tuberculosis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Tuberculosis',
      url: 'https://medlineplus.gov/tuberculosis.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-influenza': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Flu (Influenza)',
      url: 'https://medlineplus.gov/flu.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-dvt': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Deep Vein Thrombosis',
      url: 'https://medlineplus.gov/deepveinthrombosis.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-syncope': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Fainting (Syncope)',
      url: 'https://medlineplus.gov/fainting.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-cough': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Cough',
      url: 'https://medlineplus.gov/cough.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-rash': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Rashes',
      url: 'https://medlineplus.gov/rashes.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-bruising': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Bruises',
      url: 'https://medlineplus.gov/bruises.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-cellulitis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Cellulitis',
      url: 'https://medlineplus.gov/cellulitis.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-tonsillitis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Tonsillitis',
      url: 'https://medlineplus.gov/tonsillitis.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-bronchitis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Acute Bronchitis',
      url: 'https://medlineplus.gov/acutebronchitis.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }]
  };

  function applyVerifiedSources() {
    const db = global.MEDVILLE_VOCAB_DB;
    if (!db || !db.byId) return 0;
    let applied = 0;
    Object.entries(VERIFIED_SOURCES).forEach(([id, refs]) => {
      const entry = db.byId[id];
      if (!entry) return;
      entry.source = refs.slice();
      // Keep reviewStatus honestly as 'draft' until qualified clinician sign-off
      if (!entry.reviewStatus) entry.reviewStatus = 'draft';
      applied += 1;
    });
    return applied;
  }

  applyVerifiedSources();
  global.MEDVILLE_VOCAB_SOURCES = {
    VERIFIED_SOURCES,
    applyVerifiedSources,
    count: () => Object.keys(VERIFIED_SOURCES).length
  };
})(window);
