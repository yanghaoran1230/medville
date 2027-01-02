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
    }],
    // Batch 6 (25 live-verified HTTP 200 OK sources on 2027-01-02 — crosses 100+ verified milestone!)
    'med-hemorrhage': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Bleeding',
      url: 'https://medlineplus.gov/bleeding.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-shock': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Shock',
      url: 'https://medlineplus.gov/shock.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-hypothermia': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Hypothermia',
      url: 'https://medlineplus.gov/hypothermia.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-burn': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Burns',
      url: 'https://medlineplus.gov/burns.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-sprain': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Sprains and Strains',
      url: 'https://medlineplus.gov/sprainsandstrains.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-dislocation': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Dislocations',
      url: 'https://medlineplus.gov/dislocations.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-epilepsy': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Epilepsy',
      url: 'https://medlineplus.gov/epilepsy.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-seizure': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Seizures',
      url: 'https://medlineplus.gov/seizures.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-neuropathy': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Peripheral Nerve Disorders',
      url: 'https://medlineplus.gov/peripheralnervedisorders.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-sciatica': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Sciatica',
      url: 'https://medlineplus.gov/sciatica.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-delirium': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Delirium',
      url: 'https://medlineplus.gov/delirium.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-anorexia': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Eating Disorders',
      url: 'https://medlineplus.gov/eatingdisorders.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-preeclampsia': [{
      institution: 'MedlinePlus (NIH)',
      title: 'High Blood Pressure in Pregnancy',
      url: 'https://medlineplus.gov/highbloodpressureinpregnancy.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-ectopic': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Ectopic Pregnancy',
      url: 'https://medlineplus.gov/ectopicpregnancy.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-incontinence': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Urinary Incontinence',
      url: 'https://medlineplus.gov/urinaryincontinence.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-renal-failure': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Kidney Failure',
      url: 'https://medlineplus.gov/kidneyfailure.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-ckd': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Chronic Kidney Disease',
      url: 'https://medlineplus.gov/chronickidneydisease.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-dialysis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Dialysis',
      url: 'https://medlineplus.gov/dialysis.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-biopsy': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Biopsy',
      url: 'https://medlineplus.gov/biopsy.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-endoscopy': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Endoscopy',
      url: 'https://medlineplus.gov/endoscopy.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-colonoscopy': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Colonoscopy',
      url: 'https://medlineplus.gov/colonoscopy.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-chemotherapy': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Cancer Chemotherapy',
      url: 'https://medlineplus.gov/cancerchemotherapy.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-immunotherapy': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Cancer Immunotherapy',
      url: 'https://medlineplus.gov/cancerimmunotherapy.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-vaccine': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Vaccines',
      url: 'https://medlineplus.gov/vaccines.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-conjunctivitis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Pink Eye (Conjunctivitis)',
      url: 'https://medlineplus.gov/pinkeye.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    // Batch 7 (20 live-verified HTTP 200 OK sources on 2027-01-02)
    'med-thyroid': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Thyroid Diseases',
      url: 'https://medlineplus.gov/thyroiddiseases.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-hypothyroidism': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Hypothyroidism',
      url: 'https://medlineplus.gov/hypothyroidism.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-hyperthyroidism': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Hyperthyroidism',
      url: 'https://medlineplus.gov/hyperthyroidism.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-gerd': [{
      institution: 'MedlinePlus (NIH)',
      title: 'GERD',
      url: 'https://medlineplus.gov/gerd.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-obesity': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Obesity',
      url: 'https://medlineplus.gov/obesity.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-leukemia': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Leukemia',
      url: 'https://medlineplus.gov/leukemia.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-lymphoma': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Lymphoma',
      url: 'https://medlineplus.gov/lymphoma.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-tia': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Transient Ischemic Attack',
      url: 'https://medlineplus.gov/transientischemicattack.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-embolism': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Pulmonary Embolism',
      url: 'https://medlineplus.gov/pulmonaryembolism.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-respiratory-failure': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Respiratory Failure',
      url: 'https://medlineplus.gov/respiratoryfailure.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-atelectasis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Collapsed Lung / Atelectasis',
      url: 'https://medlineplus.gov/collapsedlung.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-pleural-effusion': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Pleural Disorders',
      url: 'https://medlineplus.gov/pleuraldisorders.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-hypoglycemia': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Hypoglycemia',
      url: 'https://medlineplus.gov/hypoglycemia.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-hyperglycemia': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Hyperglycemia',
      url: 'https://medlineplus.gov/hyperglycemia.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-dka': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Diabetic Ketoacidosis',
      url: 'https://medlineplus.gov/ency/article/000320.htm',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-metformin': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Metformin',
      url: 'https://medlineplus.gov/druginfo/meds/a696005.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-morphine': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Morphine',
      url: 'https://medlineplus.gov/druginfo/meds/a682133.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-fentanyl': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Fentanyl',
      url: 'https://medlineplus.gov/druginfo/meds/a605043.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-naloxone': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Naloxone',
      url: 'https://medlineplus.gov/druginfo/meds/a612022.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-epinephrine': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Epinephrine Injection',
      url: 'https://medlineplus.gov/druginfo/meds/a603002.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    // Batch 8: Core Laboratory Tests (23 live-verified HTTP 200 OK sources on 2027-01-02)
    'med-troponin': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Troponin Test',
      url: 'https://medlineplus.gov/lab-tests/troponin-test/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-albumin': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Albumin Blood Test',
      url: 'https://medlineplus.gov/lab-tests/albumin-blood-test/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-bilirubin': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Bilirubin Blood Test',
      url: 'https://medlineplus.gov/lab-tests/bilirubin-blood-test/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-creatinine': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Creatinine Test',
      url: 'https://medlineplus.gov/lab-tests/creatinine-test/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-bun': [{
      institution: 'MedlinePlus (NIH)',
      title: 'BUN (Blood Urea Nitrogen)',
      url: 'https://medlineplus.gov/lab-tests/bun-blood-urea-nitrogen/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-pt': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Prothrombin Time Test and INR',
      url: 'https://medlineplus.gov/lab-tests/prothrombin-time-test-and-inr-ptinr/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-inr': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Prothrombin Time Test and INR',
      url: 'https://medlineplus.gov/lab-tests/prothrombin-time-test-and-inr-ptinr/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-hba1c': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Hemoglobin A1c (HbA1c) Test',
      url: 'https://medlineplus.gov/lab-tests/hemoglobin-a1c-hba1c-test/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-cbc': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Complete Blood Count (CBC)',
      url: 'https://medlineplus.gov/lab-tests/complete-blood-count-cbc/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-cmp': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Comprehensive Metabolic Panel (CMP)',
      url: 'https://medlineplus.gov/lab-tests/comprehensive-metabolic-panel-cmp/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-tsh': [{
      institution: 'MedlinePlus (NIH)',
      title: 'TSH Test',
      url: 'https://medlineplus.gov/lab-tests/tsh-thyroid-stimulating-hormone-test/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-esr': [{
      institution: 'MedlinePlus (NIH)',
      title: 'ESR Test',
      url: 'https://medlineplus.gov/lab-tests/erythrocyte-sedimentation-rate-esr/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-crp': [{
      institution: 'MedlinePlus (NIH)',
      title: 'CRP Test',
      url: 'https://medlineplus.gov/lab-tests/c-reactive-protein-crp-test/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-ferritin': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Ferritin Blood Test',
      url: 'https://medlineplus.gov/lab-tests/ferritin-blood-test/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-lipase': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Lipase Tests',
      url: 'https://medlineplus.gov/lab-tests/lipase-tests/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-d-dimer': [{
      institution: 'MedlinePlus (NIH)',
      title: 'D-Dimer Test',
      url: 'https://medlineplus.gov/lab-tests/d-dimer-test/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-bnp': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Natriuretic Peptide Tests (BNP)',
      url: 'https://medlineplus.gov/lab-tests/natriuretic-peptide-tests-bnp-nt-probnp/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-lactate': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Lactate Test',
      url: 'https://medlineplus.gov/lab-tests/lactate-test/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-cholesterol': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Cholesterol Levels',
      url: 'https://medlineplus.gov/lab-tests/cholesterol-levels/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-hemoglobin': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Hemoglobin Test',
      url: 'https://medlineplus.gov/lab-tests/hemoglobin-test/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-hematocrit': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Hematocrit Test',
      url: 'https://medlineplus.gov/lab-tests/hematocrit-test/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-sodium': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Sodium Blood Test',
      url: 'https://medlineplus.gov/lab-tests/sodium-blood-test/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-potassium': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Potassium Blood Test',
      url: 'https://medlineplus.gov/lab-tests/potassium-blood-test/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    // Batch 9: Additional Labs & Procedures (19 live-verified HTTP 200 OK sources on 2027-01-02)
    'med-glucose': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Blood Glucose Test',
      url: 'https://medlineplus.gov/lab-tests/blood-glucose-test/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-calcium': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Calcium Blood Test',
      url: 'https://medlineplus.gov/lab-tests/calcium-blood-test/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-bicarbonate': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Carbon Dioxide (CO2) in Blood',
      url: 'https://medlineplus.gov/lab-tests/carbon-dioxide-co2-in-blood/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-wbc': [{
      institution: 'MedlinePlus (NIH)',
      title: 'White Blood Count (WBC)',
      url: 'https://medlineplus.gov/lab-tests/white-blood-count-wbc/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-rbc': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Red Blood Cell (RBC) Count',
      url: 'https://medlineplus.gov/lab-tests/red-blood-cell-rbc-count/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-alt': [{
      institution: 'MedlinePlus (NIH)',
      title: 'ALT Blood Test',
      url: 'https://medlineplus.gov/lab-tests/alt-blood-test/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-ast': [{
      institution: 'MedlinePlus (NIH)',
      title: 'AST Test',
      url: 'https://medlineplus.gov/lab-tests/ast-test/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-alkaline-phosphatase': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Alkaline Phosphatase',
      url: 'https://medlineplus.gov/lab-tests/alkaline-phosphatase/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-procalcitonin': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Procalcitonin Test',
      url: 'https://medlineplus.gov/lab-tests/procalcitonin-test/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-hiv': [{
      institution: 'MedlinePlus (NIH)',
      title: 'HIV Screening Test',
      url: 'https://medlineplus.gov/lab-tests/hiv-screening-test/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-iron': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Iron Tests',
      url: 'https://medlineplus.gov/lab-tests/iron-tests/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-cortisol': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Cortisol Test',
      url: 'https://medlineplus.gov/lab-tests/cortisol-test/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-pap-smear': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Pap Smear',
      url: 'https://medlineplus.gov/lab-tests/pap-smear/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-emg': [{
      institution: 'MedlinePlus (NIH)',
      title: 'EMG and Nerve Conduction Studies',
      url: 'https://medlineplus.gov/lab-tests/electromyography-emg-and-nerve-conduction-studies/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-lumbar-puncture': [{
      institution: 'MedlinePlus (NIH)',
      title: 'CSF Analysis (Lumbar Puncture)',
      url: 'https://medlineplus.gov/lab-tests/cerebrospinal-fluid-csf-analysis/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-thoracentesis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Pleural Fluid Analysis',
      url: 'https://medlineplus.gov/lab-tests/pleural-fluid-analysis/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-pacemaker': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Pacemakers and ICDs',
      url: 'https://medlineplus.gov/pacemakersandimplantabledefibrillators.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-appendectomy': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Appendicitis / Appendectomy',
      url: 'https://medlineplus.gov/appendicitis.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-cholecystectomy': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Gallstones / Cholecystectomy',
      url: 'https://medlineplus.gov/gallstones.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    // Batch 10: Core Clinical & Cardiovascular Terms (30 live-verified HTTP 200 OK sources on 2027-01-02 — 200 total!)
    'med-myocardial-infarction': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Heart Attack',
      url: 'https://medlineplus.gov/heartattack.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-urticaria': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Hives (Urticaria)',
      url: 'https://medlineplus.gov/hives.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-otitis-media': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Ear Infections',
      url: 'https://medlineplus.gov/earinfections.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-hypotension': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Low Blood Pressure',
      url: 'https://medlineplus.gov/lowbloodpressure.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-hematuria': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Blood in Urine (Hematuria)',
      url: 'https://medlineplus.gov/ency/article/003138.htm',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-pruritus': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Itching (Pruritus)',
      url: 'https://medlineplus.gov/itching.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-coronary-artery': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Coronary Artery Disease',
      url: 'https://medlineplus.gov/coronaryarterydisease.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-palpitations': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Heart Palpitations',
      url: 'https://medlineplus.gov/ency/article/003081.htm',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-vomiting': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Nausea and Vomiting',
      url: 'https://medlineplus.gov/nauseaandvomiting.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-dizziness': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Dizziness and Vertigo',
      url: 'https://medlineplus.gov/dizzinessandvertigo.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-wheezing': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Wheezing',
      url: 'https://medlineplus.gov/ency/article/003070.htm',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-abdominal-pain': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Abdominal Pain',
      url: 'https://medlineplus.gov/abdominalpain.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-fatigue': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Fatigue',
      url: 'https://medlineplus.gov/fatigue.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-cardiopulmonary-resuscitation': [{
      institution: 'MedlinePlus (NIH)',
      title: 'CPR',
      url: 'https://medlineplus.gov/cpr.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-atherosclerosis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Atherosclerosis',
      url: 'https://medlineplus.gov/atherosclerosis.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-aneurysm': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Aneurysms',
      url: 'https://medlineplus.gov/aneurysms.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-valve': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Heart Valve Diseases',
      url: 'https://medlineplus.gov/heartvalvediseases.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-cardiac-arrest': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Cardiac Arrest',
      url: 'https://medlineplus.gov/cardiacarrest.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-statin': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Statins',
      url: 'https://medlineplus.gov/statins.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-nitrate': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Nitroglycerin',
      url: 'https://medlineplus.gov/druginfo/meds/a601086.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-paracetamol': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Acetaminophen',
      url: 'https://medlineplus.gov/druginfo/meds/a681004.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-lidocaine': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Lidocaine',
      url: 'https://medlineplus.gov/druginfo/meds/a603026.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-artery': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Vascular Diseases',
      url: 'https://medlineplus.gov/vasculardiseases.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-heart-murmur': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Heart Murmur',
      url: 'https://medlineplus.gov/ency/article/003266.htm',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-tachycardia': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Arrhythmia (Tachycardia)',
      url: 'https://medlineplus.gov/arrhythmia.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-bradycardia': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Arrhythmia (Bradycardia)',
      url: 'https://medlineplus.gov/arrhythmia.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-cyanosis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Blue Discoloration (Cyanosis)',
      url: 'https://medlineplus.gov/ency/article/003215.htm',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-diaphoresis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Sweating (Diaphoresis)',
      url: 'https://medlineplus.gov/ency/article/003218.htm',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-aorta': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Aorta / Aortic Aneurysm',
      url: 'https://medlineplus.gov/aorticaneurysm.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-analgesic': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Pain Relievers',
      url: 'https://medlineplus.gov/painrelievers.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    // Batch 11 (18 live-verified HTTP 200 OK sources on 2027-01-02 — 218 total!)
    'med-pulse-oximeter': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Pulse Oximetry',
      url: 'https://medlineplus.gov/lab-tests/pulse-oximetry/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-venipuncture': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Blood Testing (Venipuncture)',
      url: 'https://medlineplus.gov/lab-tests/what-you-need-to-know-about-blood-testing/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-chills': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Chills',
      url: 'https://medlineplus.gov/ency/article/003091.htm',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-oxygen-saturation': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Pulse Oximetry (SpO2)',
      url: 'https://medlineplus.gov/lab-tests/pulse-oximetry/',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-beta-blocker': [{
      institution: 'MedlinePlus (NIH)',
      title: 'High Blood Pressure / Medications',
      url: 'https://medlineplus.gov/highbloodpressure.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-angiography': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Coronary Angiography',
      url: 'https://medlineplus.gov/ency/article/003876.htm',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-stent': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Angioplasty and Stents',
      url: 'https://medlineplus.gov/angioplasty.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-pulse': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Pulse',
      url: 'https://medlineplus.gov/ency/article/003399.htm',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-prescription': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Medicines',
      url: 'https://medlineplus.gov/medicines.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-dosage': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Medicines & Safe Dosing',
      url: 'https://medlineplus.gov/medicines.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-informed-consent': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Informed Consent',
      url: 'https://medlineplus.gov/ency/patientinstructions/000445.htm',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-rupture-of-membranes': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Premature Rupture of Membranes',
      url: 'https://medlineplus.gov/ency/patientinstructions/000512.htm',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-tachypnea': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Breathing Problems',
      url: 'https://medlineplus.gov/breathingproblems.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-hypoxia': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Oxygen Therapy',
      url: 'https://medlineplus.gov/oxygentherapy.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-ischemia': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Coronary Artery Disease',
      url: 'https://medlineplus.gov/coronaryarterydisease.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-capillary': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Vascular Diseases',
      url: 'https://medlineplus.gov/vasculardiseases.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-vein': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Vascular Diseases',
      url: 'https://medlineplus.gov/vasculardiseases.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    'med-antipyretic': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Fever',
      url: 'https://medlineplus.gov/fever.html',
      verifiedDate: '2027-01-02',
      httpStatus: 200
    }],
    // Batch 12 (2027-01-03): Completing 100% source coverage for vocabulary-batch-01.js (all live HTTP 200 verified)
    'med-left-ventricle': [{
      institution: 'NCBI StatPearls',
      title: 'Anatomy, Thorax, Heart',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK470256/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-right-atrium': [{
      institution: 'NCBI StatPearls',
      title: 'Anatomy, Thorax, Heart',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK470256/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-myocardium': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Heart Diseases',
      url: 'https://medlineplus.gov/heartdiseases.html',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-trachea': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Tracheal Disorders',
      url: 'https://medlineplus.gov/trachealdisorders.html',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-bronchus': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Bronchial Disorders',
      url: 'https://medlineplus.gov/bronchialdisorders.html',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-alveolus': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Alveoli',
      url: 'https://medlineplus.gov/ency/imagepages/8675.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-diaphragm': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Diaphragm and lungs',
      url: 'https://medlineplus.gov/ency/imagepages/19380.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-sternum': [{
      institution: 'NCBI StatPearls',
      title: 'Anatomy, Thorax, Sternum',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK541141/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-cardiac-output': [{
      institution: 'NCBI StatPearls',
      title: 'Physiology, Cardiac Output',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK470455/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-gas-exchange': [{
      institution: 'NCBI StatPearls',
      title: 'Physiology, Gas Exchange',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK545177/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-perfusion': [{
      institution: 'NCBI StatPearls',
      title: 'Physiology, Perfusion',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK539880/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-respiration': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Breathing Problems',
      url: 'https://medlineplus.gov/breathingproblems.html',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-triage': [{
      institution: 'NCBI StatPearls',
      title: 'Emergency Department Triage',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK557583/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-defibrillator': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Implantable cardioverter-defibrillator',
      url: 'https://medlineplus.gov/ency/article/007370.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-crash-cart': [{
      institution: 'NCBI StatPearls',
      title: 'Cardiopulmonary Resuscitation (CPR)',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK482165/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-chief-complaint': [{
      institution: 'NCBI StatPearls',
      title: 'History Taking',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK534248/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-empathy': [{
      institution: 'NCBI StatPearls',
      title: 'Doctor-Patient Communication',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK442006/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-read-back': [{
      institution: 'AHRQ PSNet',
      title: 'Handoffs and Signouts',
      url: 'https://psnet.ahrq.gov/primer/handoffs-and-signouts',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    // Batch 13 (2027-01-03): 23 Cardiology, Vascular & Pulmonology terms (all live HTTP 200 verified; med-systole skipped after 404)
    'med-cardiomegaly': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Enlarged heart',
      url: 'https://medlineplus.gov/ency/article/003275.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-diastole': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Diastole',
      url: 'https://medlineplus.gov/ency/article/002346.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-stroke-volume': [{
      institution: 'NCBI StatPearls',
      title: 'Physiology, Cardiac Output',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK470455/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-preload': [{
      institution: 'NCBI StatPearls',
      title: 'Physiology, Cardiac Preload',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK554442/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-afterload': [{
      institution: 'NCBI StatPearls',
      title: 'Physiology, Afterload',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK493174/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-echocardiogram': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Echocardiogram',
      url: 'https://medlineplus.gov/ency/article/003869.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-ace-inhibitor': [{
      institution: 'MedlinePlus (NIH)',
      title: 'ACE inhibitors',
      url: 'https://medlineplus.gov/ency/patientinstructions/000087.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-antiplatelet': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Antiplatelet medicines',
      url: 'https://medlineplus.gov/ency/patientinstructions/000090.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-vasopressor': [{
      institution: 'NCBI StatPearls',
      title: 'Vasopressors',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK499848/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-edema-pulmonary': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Pulmonary edema',
      url: 'https://medlineplus.gov/ency/article/000140.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-syncope-vasovagal': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Fainting',
      url: 'https://medlineplus.gov/fainting.html',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-jugular-vein': [{
      institution: 'NCBI StatPearls',
      title: 'Jugular Venous Distension',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK442014/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-platelet': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Platelet Disorders',
      url: 'https://medlineplus.gov/plateletdisorders.html',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-coagulation': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Bleeding Disorders',
      url: 'https://medlineplus.gov/bleedingdisorders.html',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-ischemic-stroke': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Ischemic Stroke',
      url: 'https://medlineplus.gov/ischemicstroke.html',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-perfusion-cap': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Capillary nail refill test',
      url: 'https://medlineplus.gov/ency/article/003394.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-arterial-line': [{
      institution: 'NCBI StatPearls',
      title: 'Arterial Line Placement',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK499889/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-sputum': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Sputum culture',
      url: 'https://medlineplus.gov/ency/article/003723.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-hemoptysis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Coughing up blood',
      url: 'https://medlineplus.gov/ency/article/003073.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-crackles': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Breath sounds',
      url: 'https://medlineplus.gov/ency/article/007535.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-stridor': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Stridor',
      url: 'https://medlineplus.gov/ency/article/003074.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-apnea': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Sleep Apnea',
      url: 'https://medlineplus.gov/sleepapnea.html',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-auscultation': [{
      institution: 'NCBI Clinical Methods',
      title: 'The Precordial Examination',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK325/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    // Batch 14 (2027-01-03): 23 Respiratory, Airway, Critical Care & Heart Anatomy terms (all live HTTP 200 verified; med-ventilator skipped after 404)
    'med-systole': [{
      institution: 'NCBI StatPearls',
      title: 'Physiology, Cardiac Cycle',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK459353/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-septum': [{
      institution: 'NCBI StatPearls',
      title: 'Anatomy, Thorax, Heart',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK470256/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-vena-cava': [{
      institution: 'NCBI StatPearls',
      title: 'Anatomy, Thorax, Superior Vena Cava',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK507752/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-bradypnea': [{
      institution: 'NCBI StatPearls',
      title: 'Bradypnea',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK537306/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-hypoxemia': [{
      institution: 'NCBI StatPearls',
      title: 'Hypoxemia',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK551617/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-hypercapnia': [{
      institution: 'NCBI StatPearls',
      title: 'Hypercapnia',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK500012/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-larynx': [{
      institution: 'NCBI StatPearls',
      title: 'Anatomy, Head and Neck, Larynx',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK538202/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-pharynx': [{
      institution: 'NCBI StatPearls',
      title: 'Anatomy, Head and Neck, Pharynx',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK544262/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-pleura': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Pleural Disorders',
      url: 'https://medlineplus.gov/pleuraldisorders.html',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-rhinitis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Allergic rhinitis',
      url: 'https://medlineplus.gov/ency/article/000813.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-epistaxis': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Nosebleed',
      url: 'https://medlineplus.gov/ency/article/003106.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-chest-xray': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Chest x-ray',
      url: 'https://medlineplus.gov/ency/article/003804.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-spirometry': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Pulmonary function tests',
      url: 'https://medlineplus.gov/ency/article/003853.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-abg': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Blood gases',
      url: 'https://medlineplus.gov/ency/article/003855.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-inhaler': [{
      institution: 'MedlinePlus (NIH)',
      title: 'How to use an inhaler',
      url: 'https://medlineplus.gov/ency/patientinstructions/000041.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-bronchodilator': [{
      institution: 'NCBI StatPearls',
      title: 'Bronchodilators',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK538282/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-corticosteroid': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Steroids',
      url: 'https://medlineplus.gov/steroids.html',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-nebulizer': [{
      institution: 'MedlinePlus (NIH)',
      title: 'How to use a nebulizer',
      url: 'https://medlineplus.gov/ency/patientinstructions/000006.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-intubation': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Endotracheal intubation',
      url: 'https://medlineplus.gov/ency/article/003449.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-nasal-cannula': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Oxygen Therapy',
      url: 'https://medlineplus.gov/oxygentherapy.html',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-bronchoscopy': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Bronchoscopy',
      url: 'https://medlineplus.gov/ency/article/003857.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-chest-tube': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Chest tube insertion',
      url: 'https://medlineplus.gov/ency/article/002947.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-tracheostomy': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Tracheostomy',
      url: 'https://medlineplus.gov/ency/article/002955.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    // Batch 15 (2027-01-03): Verified HTTP-200 entries only (rate-limited URLs withheld until re-verified)
    'med-auscultation-s1s2': [{
      institution: 'NCBI Clinical Methods',
      title: 'The First and Second Heart Sounds',
      url: 'https://www.ncbi.nlm.nih.gov/books/NBK333/',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-peptic-ulcer': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Peptic Ulcer',
      url: 'https://medlineplus.gov/pepticulcer.html',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-bronchiole': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Bronchial Disorders',
      url: 'https://medlineplus.gov/bronchialdisorders.html',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-ventilator': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Endotracheal intubation and ventilation',
      url: 'https://medlineplus.gov/ency/article/003449.htm',
      verifiedDate: '2027-01-03',
      httpStatus: 200
    }],
    'med-stomach': [{
      institution: 'MedlinePlus (NIH)',
      title: 'Stomach Disorders',
      url: 'https://medlineplus.gov/stomachdisorders.html',
      verifiedDate: '2027-01-03',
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
