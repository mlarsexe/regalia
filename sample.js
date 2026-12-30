// Entirely fictional studio. Source keys are rebound once for each new workspace.
function makeStudio(blank=false){
 const day='2026-06-14';
 if(blank)return {day,historyFrom:day,projects:[],tasks:[],routines:[],agents:[],skills:[],notes:[],resources:[]};
 const projects=[
 {
  "id": "arc",
  "name": "Project 1",
  "lead": "Ada Chen",
  "metric": "Freelance listings screened",
  "daily": [
   19,
   26,
   14,
   28,
   24,
   32,
   21,
   27,
   34,
   29,
   40,
   38,
   44,
   47
  ],
  "color": 0
 },
 {
  "id": "folio",
  "name": "Project 2",
  "lead": "Ellis Reed",
  "metric": "Planner preview downloads",
  "daily": [
   4,
   5,
   6,
   3,
   8,
   4,
   3,
   4,
   8,
   null,
   9,
   6,
   0,
   10
  ],
  "color": 1
 },
 {
  "id": "grove",
  "name": "Project 3",
  "lead": "Mina Sol",
  "metric": "Organizer design views",
  "daily": [
   84,
   78,
   93,
   121,
   118,
   104,
   128,
   144,
   138,
   157,
   132,
   164,
   178,
   185
  ],
  "color": 2
 }
];
 const finished=[
 [
  "Define four contract filters",
  "Select two planner page sizes",
  "Sketch six tray layouts"
 ],
 [
  "Log the June search lanes",
  "Draft a personal-use license",
  "Collect 12 organizer designs"
 ],
 [
  "Filter out unpaid trials",
  "Prepare 9 printable worksheets",
  "Compare divider thicknesses"
 ],
 [
  "Save 12 complete briefs",
  "Export A4 and US Letter covers",
  "Check five drawer depths"
 ],
 [
  "Compare two fixed milestones",
  "Add low-ink planning pages",
  "Compare 8 modular organizers"
 ],
 [
  "Exclude four expired postings",
  "Write printing instructions",
  "Check support-free geometry"
 ],
 [
  "Draft a handoff checklist",
  "Build two planner previews",
  "Review the pen-tray clearances"
 ],
 [
  "Review three client questions",
  "Test grayscale page contrast",
  "Group 24 organizer requests"
 ],
 [
  "Review the intake template",
  "Validate low-ink margins",
  "Inspect the cable channel"
 ],
 [
  "Audit one rejected trial brief",
  "Repair two broken planner links",
  "Print the first divider coupon"
 ],
 [
  "Reconcile the contract shortlist",
  "Verify the 12-file archive"
 ]
];
 const active=[
 [
  "Confirm the inventory brief is still open",
  "Ask for a fresh opening date before spending time on a quote. No outreach authorized."
 ],
 [
  "Confirm rights for two planner icons",
  "Request printable redistribution terms or replace the icons before launch."
 ],
 [
  "Verify the narrow drawer fit",
  "The tray lip catches at 38 mm. Measure the revised corner before listing the organizer."
 ],
 [
  "Shortlist dashboard contracts",
  "Compare three fixed-scope opportunities and flag any undefined data cleanup."
 ],
 [
  "Choose the planner preview layout",
  "Compare the weekly grid with a habit tracker. Recommend one image to test first."
 ],
 [
  "Prototype removable dividers",
  "Try a 0.35 mm clearance coupon before printing an entire drawer insert."
 ],
 [
  "Prepare a scope for the reorder dashboard",
  "Specify one inventory CSV, a single reorder view and a 30-minute handoff. Keep the draft local."
 ],
 [
  "Publish a print-at-home FAQ draft",
  "Explain 100% scale, supported paper sizes and low-ink settings."
 ],
 [
  "Check wall thickness at the notch",
  "Measure all four corners against the 1.6 mm target."
 ],
 [
  "Check both planner PDF margins",
  "Print one A4 page and one Letter page before repeating the full export."
 ],
 [
  "Compare three cable tray variants",
  "Photograph how a 6 mm cable sits in each channel."
 ],
 [
  "Add a divider sizing table",
  "List the inner length, width and tolerances for all six tray widths."
 ],
 [
  "Validate a two-drawer set",
  "Recheck the footprint in both shallow and deep drawers."
 ],
 [
  "Test a Sunday-start layout",
  "Preserve dates and page breaks when shifting the week boundary."
 ],
 [
  "Summarize the first 24 requests",
  "Keep desk cable storage and stationery requests separate."
 ]
];
 const tasks=[];
 function add(p,title,stage,detail,doneOn=null,due=null){
   tasks.push({id:'t'+tasks.length,project:p.id,title,owner:p.lead,stage,detail,doneOn,due});
 }
 const date=d=>'2026-06-'+String(d).padStart(2,'0');
 [1,2,1,3,2,1,2,1,3,2,4,2,3,5].forEach((n,i)=>{
   for(let j=0;j<n;j++){
     const k=tasks.length,title=finished[Math.floor(k/3)][k%3];
     add(projects[k%3],title,'Done',title+' · Recorded in the June '+(i+1)+' studio review. Check project evidence before reusing the result.',date(i+1));
   }
 });
 active.forEach(([title,detail],i)=>add(projects[i%3],title,i<3?'Blocked':i<6?'In progress':'Ready',detail,null,date(15+Math.floor(i/3))));
 const library={
 "routines": [
  {
   "name": "Recheck shortlisted contracts",
   "project": "arc",
   "cadence": "Monday · confirm posting status",
   "next": "2026-06-15",
   "last": "2026-06-08",
   "result": "Reviewed",
   "observation": "Two briefs were open. One had no confirmed closing date."
  },
  {
   "name": "Validate the printable archive",
   "project": "folio",
   "cadence": "Tuesday and after each ZIP rebuild",
   "next": "2026-06-16",
   "last": "2026-06-09",
   "result": "Skipped",
   "observation": "The archive was still being rebuilt. No files were inspected."
  },
  {
   "name": "Review organizer fit reports",
   "project": "grove",
   "cadence": "Wednesday · group by drawer depth",
   "next": "2026-06-17",
   "last": null,
   "result": null
  },
  {
   "name": "Reconcile the contract scan",
   "project": "arc",
   "cadence": "Friday and before a new shortlist",
   "next": "2026-06-19",
   "last": "2026-06-12",
   "result": "Needs review",
   "observation": "A repost shared the original brief. Match by listing reference before counting."
  }
 ],
 "skills": [
  {
   "id": "copy",
   "name": "Contract screening",
   "detail": "Before drafting a quote, deduplicate listing references, remove closed briefs and check budget, deliverables and access."
  },
  {
   "id": "contrast",
   "name": "Independent sample review",
   "detail": "After a correction, repeat the failing case and one adjacent control. Record what you did not inspect."
  },
  {
   "id": "print",
   "name": "Printable release QA",
   "detail": "After rebuilding a download, extract it to a new folder. Open each PDF and follow each local link before approving the archive."
  },
  {
   "id": "map",
   "name": "Demand analysis",
   "detail": "Before choosing a product variant, group dated requests by use case. Count each request once and flag fit constraints separately."
  }
 ],
 "agents": [
  {
   "id": "pip",
   "name": "Pip",
   "detail": "Opportunity researcher. Qualify freelance dashboard briefs and identify the questions that could change a quote.",
   "skills": [
    "copy"
   ]
  },
  {
   "id": "lin",
   "name": "Lin",
   "detail": "Publishing lead. Compare planner preview options, validate both paper sizes and flag licensing blockers.",
   "skills": [
    "print",
    "map"
   ]
  },
  {
   "id": "ash",
   "name": "Ash",
   "detail": "Design researcher. Translate drawer measurements and requests into testable organizer changes.",
   "skills": [
    "map"
   ]
  },
  {
   "id": "rowan",
   "name": "Rowan",
   "detail": "Independent reviewer. Recount eligible briefs and check a rejected example before the shortlist is accepted.",
   "skills": [
    "contrast"
   ]
  }
 ],
 "notes": [
  {
   "project": "arc",
   "name": "Which contract deserves a scope draft?",
   "date": "2026-06-14",
   "summary": "Only one of the three shortlisted briefs includes a sample file.",
   "body": "The reorder dashboard brief supplies a CSV and names the columns. The other two do not say who will clean the inputs. Scope uncertainty could make a fixed quote too low.",
   "decision": "Draft the reorder dashboard scope first. Confirm the source file and deadline before contacting anyone."
  },
  {
   "project": "folio",
   "name": "A missing day in the planner preview",
   "date": "2026-06-14",
   "summary": "37 preview downloads across six reported days.",
   "body": "June 10 is missing from the export. June 13 reported zero. The June 8–14 total covers free sample files and cannot establish paid demand.",
   "decision": "Recover the missing export before comparing this week with the prior week."
  },
  {
   "project": "grove",
   "name": "Why the tray catches on opening",
   "date": "2026-06-13",
   "summary": "The corner lip rubbed in one of five test drawers.",
   "body": "A 38 mm opening left less than 1 mm above the current lip. The other four test drawers had more than 2 mm of clearance.",
   "decision": "Print a shorter corner coupon and check the 38 mm drawer again."
  }
 ],
 "resources": [
  {
   "project": "arc",
   "name": "Contract qualification scorecard",
   "kind": "Screening rules",
   "body": "June 8–14 · 40 saved briefs\nRemove duplicate listing references first. Keep open briefs with a named deliverable, a stated budget and a clear handoff. Hold unpaid trials and undefined cleanup.\n\nSample shortlist · Reorder dashboard, grant tracker, supplier comparison. No submissions authorized."
  },
  {
   "project": "folio",
   "name": "Printable planner · release manifest",
   "kind": "Release checklist",
   "body": "9 worksheets and 3 guides · A4 and Letter variants.\nExtract to a clean folder. Check each local link, one grayscale print and the first and last page margins. Two icon licenses still need review."
  },
  {
   "project": "grove",
   "name": "Drawer organizer · prototype dimensions",
   "kind": "Test reference",
   "body": "First coupon · 37.5 mm outside height\nRevision · 36 mm with a rounded lip\nMinimum test drawer · 38 mm opening\n\nPrint the corner section first. Test sliding clearance before a full tray print."
  }
 ]
};
 return {day,historyFrom:date(1),projects,tasks,...library};
}
if(typeof module!=='undefined')module.exports=makeStudio;
