import { MODULES } from "../../config/router/index";

// Each row: [label, status, count in summary-counts, page (permission id), tab]
const APPROVAL_ROWS = [
  ["Manpower Form", "manpower", "SUBMISSIONAPPROVAL"],
  ["Registration", "registration", "REGISTRATIONAPPROVAL"],
  ["201 Data Change", "data_change.form", "DATACHANGEAPPROVAL"],
  ["MDA (Data Change)", "data_change.mda", "MDA.MDAAPPROVAL"],
  ["DA Form", "da.form", "DEVELOPMENTALASSIGNMENT.DAFORMAPPROVAL"],
  [
    "DA Recommendation",
    "da.recommendation",
    "DEVELOPMENTALASSIGNMENT.DARECOMMENDATIONAPPROVAL",
  ],
  ["MDA (DA)", "da.mda_initial", "MDA.DAMDAAPPROVAL"],
  ["MDA (DA Recommendation)", "da.mda_final", "MDA.MDARECOMMENDATIONAPPROVAL"],
  ["Evaluation", "probationary.form", "EVALUATION.EVALUATIONAPPROVAL"],
  [
    "Evaluation Recommendation",
    "probationary.recommendation",
    "EVALUATION.EVALUATIONRECOMMENDATIONAPPROVAL",
  ],
  ["MDA (Evaluation)", "probationary.mda", "MDA.MDAEVALUATIONAPPROVAL"],
  ["Annual Performance Evaluation", "performance", "BIANNUALAPPROVAL"],
  ["CAT 1", "da_tasks.cat1", "CATONEAPPROVAL"],
  ["CAT 2", "da_tasks.cat2", "CATTWOAPPROVAL"],
  ["PDP", "da_tasks.pdp", "PDPAPPROVAL"],
  ["PDP 2", "da_tasks.pdp2", "PDPTWOAPPROVAL"],
].map(([label, count, page]) => [
  label,
  "",
  `approval.${count}`,
  `APPROVING.${page}`,
]);

const SENT_BACK_ROWS = [
  ["Manpower Form", "manpower", "MRFMAINCONTAINER"],
  ["201 Data Change", "data_change", "DATACHANGEMAINCONTAINER"],
  ["DA Form", "da", "DEVELOPMENTALASSIGNMENTFORM.DAFORM"],
  [
    "DA Recommendation",
    "da_recommendation",
    "DEVELOPMENTALASSIGNMENTFORM.DARECOMMENDATION",
  ],
  ["Evaluation", "probationary", "EVALUATIONFORM.EVALUATIONFORMCHILD"],
  [
    "Evaluation Recommendation",
    "probationary_recommendation",
    "EVALUATIONFORM.EVALUATIONRECOMMENDATION",
  ],
  ["Annual Performance Evaluation", "performance", "BIANNUALPERFORMANCE"],
  ["MDA (Data Change)", "mda.data_change", "MASTERDATAAUTHORITY.MDAFORM"],
  ["MDA (DA)", "mda.da", "MASTERDATAAUTHORITY.MDADA"],
  [
    "MDA (DA Recommendation)",
    "mda.da_recommendation",
    "MASTERDATAAUTHORITY.MDARECOMMENDATION",
  ],
  [
    "MDA (Evaluation)",
    "mda.probationary",
    "MASTERDATAAUTHORITY.MDAEVALUATIONRECOMMENDATION",
  ],
].flatMap(([label, form, page]) =>
  [
    ["Awaiting resubmission", "awaiting_resubmission", "AwaitingResubmission"],
    ["Rejected", "rejected", "Rejected"],
  ].map(([status, count, tab]) => [
    label,
    status,
    `requisition.${form}.${count}`,
    `REQUEST.${page}`,
    tab,
  ]),
);

const DA_TASK_ROWS = [
  ["CAT 1", "cat1", "CATONE"],
  ["CAT 2", "cat2", "CATTWO"],
  ["PDP", "pdp", "PDP"],
  ["PDP 2", "pdp2", "PDPTWO"],
].flatMap(([label, task, page]) =>
  [
    ["For assessment", "for_assessment", "ForAssessment"],
    ["For submission", "for_submission", "ForSubmission"],
    ["Returned", "returned", "Returned"],
  ].map(([status, count, tab]) => [
    label,
    status,
    `da_tasks.${task}.${count}`,
    `DEVELOPMENTALASSIGNMENT.${page}`,
    tab,
  ]),
);

const PROCESS_ROWS = [
  [
    "Manpower Form",
    "For receiving",
    "receiving.manpower",
    "RECEIVING.PENDINGFORMS",
  ],
  ["DA Form", "For receiving", "receiving.da", "RECEIVING.DAFORMRECEIVING"],
  [
    "Open MRFs",
    "For registration",
    "employees.open_mrfs",
    "REQUEST.PENDINGREGISTRATION",
  ],
  [
    "DA Recommendation",
    "For recommendation",
    "requisition.da_recommendation.for_recommendation",
    "REQUEST.DEVELOPMENTALASSIGNMENTFORM.DARECOMMENDATION",
    "ForRecommendation",
  ],
  [
    "Evaluation Recommendation",
    "For recommendation",
    "requisition.probationary_recommendation.for_recommendation",
    "REQUEST.EVALUATIONFORM.EVALUATIONRECOMMENDATION",
    "ForRecommendation",
  ],
  [
    "MDA (Data Change)",
    "To create",
    "requisition.mda.data_change.pending_mda_creation",
    "REQUEST.MASTERDATAAUTHORITY.MDAFORM",
    "ForMDAProcessing",
  ],
  [
    "MDA (DA)",
    "To create",
    "requisition.mda.da.pending_mda_creation",
    "REQUEST.MASTERDATAAUTHORITY.MDADA",
    "ForMDAProcessing",
  ],
  [
    "MDA (DA Recommendation)",
    "To create",
    "requisition.mda.da_recommendation.pending_final_mda",
    "REQUEST.MASTERDATAAUTHORITY.MDARECOMMENDATION",
    "DAForMDAProcessing",
  ],
  [
    "MDA (Evaluation)",
    "To create",
    "requisition.mda.probationary.pending_mda_creation",
    "REQUEST.MASTERDATAAUTHORITY.MDAEVALUATIONRECOMMENDATION",
    "ForMDAProcessing",
  ],
];

const GROUPS = [
  { key: "approval", label: "Waiting for your approval", rows: APPROVAL_ROWS },
  {
    key: "sent",
    label: "Sent back to you",
    rows: [
      ...SENT_BACK_ROWS,
      [
        "Manpower Form",
        "Returned",
        "requisition.manpower.returned",
        "REQUEST.MRFMAINCONTAINER",
        "Returned",
      ],
      [
        "Registration",
        "Rejected or returned",
        "requisition.pending_registrations",
        "REQUEST.PENDINGREGISTRATION",
      ],
    ],
  },
  { key: "da", label: "DA tasks", rows: DA_TASK_ROWS },
  { key: "process", label: "To process", rows: PROCESS_ROWS },
];

// permission id -> full path, taken from the sidebar modules
const getPaths = (modules, parent = "") =>
  Object.values(modules).reduce((paths, { permissionId, path, children }) => {
    // A menu group without a path adds no segment (concern 13).
    const fullPath = parent ? (path ? `${parent}/${path}` : parent) : path;
    return {
      ...paths,
      ...(permissionId ? { [permissionId]: fullPath } : {}),
      ...(children ? getPaths(children, fullPath) : {}),
    };
  }, {});

const PATHS = getPaths(MODULES);

const getCount = (counts, path) =>
  path.split(".").reduce((value, key) => value?.[key], counts) || 0;

const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);

// Only pages in the user's sidebar count; a group without any is left out.
export const getActionGroups = (counts, permissions) =>
  GROUPS.map(({ key, label, rows: allRows }) => {
    const allowed = allRows.filter(([, , , page]) =>
      permissions.includes(page),
    );
    const rows = allowed
      .map(([rowLabel, status, count, page, tab]) => ({
        label: rowLabel,
        status,
        count: getCount(counts, count),
        overdue: key === "da" ? getCount(counts, `${count}_overdue`) : 0,
        to: tab ? `${PATHS[page]}?tab=${tab}` : PATHS[page],
      }))
      .filter((row) => row.count > 0);

    return {
      key,
      label,
      rows,
      isAllowed: allowed.length > 0,
      total: sum(rows, "count"),
      overdue: sum(rows, "overdue"),
    };
  }).filter((group) => group.isAllowed);
