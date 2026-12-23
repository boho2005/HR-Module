/* ==========================================================================
   Document types — shared sample data
   Used by DocTypes.html (Settings › Documents Types) and Documents.html.

   name       Document Type Name
   desc       Document Type Description
   mandatory  every employee must have this document on file
   template   Print template ('' = this type can't be printed).
              Paragraphs are separated by a blank line. These placeholders are
              replaced with the employee's details when printing:
                {{Employee Name}}  {{Employee ID}}  {{Job Title}}  {{Department}}
                {{Join Date}}  {{Employment Type}}  {{Manager}}  {{Today}}
   ========================================================================== */
window.DOC_TYPES = [
  { name:'National ID',          desc:'Front and back scan of the national ID card',  mandatory:true,  template:'' },
  { name:'Passport',             desc:'Photo page of a valid passport',               mandatory:false, template:'' },
  { name:'Birth Certificate',    desc:'Official birth certificate',                   mandatory:true,  template:'' },
  { name:'Bachelor Degree',      desc:'University degree certificate',                mandatory:false, template:'' },
  { name:'Master Degree',        desc:'Postgraduate degree certificate',              mandatory:false, template:'' },
  { name:'Driving License',      desc:'Valid driving license',                        mandatory:false, template:'' },
  { name:'Social Security Card', desc:'Social insurance registration',                mandatory:false, template:'' },
  { name:'Employment Contract',  desc:'Signed copy of the employment contract',       mandatory:true,  template:'' },
  { name:'Medical Certificate',  desc:'Pre-employment medical check',                 mandatory:false, template:'' },
  { name:'Photograph',           desc:'Recent passport-size photo',                   mandatory:false, template:'' },

  { name:'Employment Confirmation Letter', desc:'HR letter confirming current employment', mandatory:false, template:
    'To Whom It May Concern,\n\n' +
    'This is to certify that {{Employee Name}}, holding employee ID {{Employee ID}}, is currently employed at Valleysoft as a {{Job Title}} in the {{Department}} department on a {{Employment Type}} basis. The employee has been a member of our team since {{Join Date}}.\n\n' +
    'This letter has been issued upon the employee’s request and does not entail any liability on the part of the company.' },

  { name:'Recommendation Letter', desc:'Letter of recommendation signed by HR', mandatory:false, template:
    'To Whom It May Concern,\n\n' +
    'It is with great pleasure that I recommend {{Employee Name}}, who has served as a {{Job Title}} in our {{Department}} department since {{Join Date}}.\n\n' +
    'Throughout this tenure, {{Employee Name}} has consistently demonstrated professionalism, technical excellence, and a strong commitment to delivering high-quality work. They would be a valuable addition to any organization.\n\n' +
    'I recommend {{Employee Name}} without reservation. Please feel free to contact me should you require any further information.' },

  { name:'Experience Certificate', desc:'Certificate of work experience', mandatory:false, template:
    'This is to certify that {{Employee Name}} (ID {{Employee ID}}) has been working with Valleysoft as a {{Job Title}} in the {{Department}} department from {{Join Date}} to the present date.\n\n' +
    'During this period, the employee has been found hardworking, diligent, and professional in the performance of all assigned duties. We wish them continued success in their future endeavors.' },

  { name:'Salary Certificate', desc:'Certificate stating the monthly salary', mandatory:false, template:
    'This is to certify that {{Employee Name}}, {{Job Title}} in the {{Department}} department, is a {{Employment Type}} employee of Valleysoft, employed since {{Join Date}}.\n\n' +
    'The employee currently draws a total monthly salary of ____________________ (______________________________ only).\n\n' +
    'This certificate is issued upon the employee’s request for whatever legal purpose it may serve.' },

  { name:'No Objection Certificate', desc:'NOC for travel or visa applications', mandatory:false, template:
    'This is to certify that {{Employee Name}} (ID {{Employee ID}}) is employed at Valleysoft as a {{Job Title}} since {{Join Date}}.\n\n' +
    'The company has No Objection to the employee traveling abroad or applying for a visa during the approved leave period. The employee is expected to resume duties thereafter.\n\n' +
    'This certificate is issued upon the employee’s request.' },

  { name:'Internship Certificate', desc:'Certificate of a completed internship', mandatory:false, template:
    'This is to certify that {{Employee Name}} has successfully completed an internship at Valleysoft in the {{Department}} department.\n\n' +
    'During the internship, they showed enthusiasm, a willingness to learn, and contributed positively to the team. We wish them the best in their future endeavors.' },

  { name:'Other',                desc:'Any document that does not fit another type',  mandatory:false, template:'' }
];

/* placeholders a print template can use (shown as insert buttons in DocTypes.html) */
window.DOC_TEMPLATE_FIELDS = [
  'Employee Name', 'Employee ID', 'Job Title', 'Department',
  'Join Date', 'Employment Type', 'Manager', 'Today'
];
