/** Explicit same-scenario observations; never infer a passing version from its number. */
export type VersionComparison = {
  currentBuild:string; previousBuild:string;
  currentResult:'NG'|'OK'|'Unknown'; previousResult:'NG'|'OK'|'Unknown';
  sameScenario:boolean; evidenceRefs:string[];
};
export type RegressionTitleContext = {source?:string;fullBuild?:string;versionComparison?:VersionComparison};
export function confirmedSideEffect(context:RegressionTitleContext):boolean{
  const c=context.versionComparison;
  return context.source!=='rd-pm' && !!c && c.currentResult==='NG' && c.previousResult==='OK' &&
    c.sameScenario===true && typeof c.currentBuild==='string' && !!c.currentBuild.trim() &&
    c.currentBuild.trim()===context.fullBuild?.trim() && typeof c.previousBuild==='string' &&
    !!c.previousBuild.trim() && c.previousBuild.trim()!==c.currentBuild.trim() &&
    Array.isArray(c.evidenceRefs) && c.evidenceRefs.length>0 &&
    c.evidenceRefs.every(ref=>typeof ref==='string'&&!!ref.trim());
}
function openingTags(title:string):string{
  return /^.*? - ((?:\[[^\]\r\n]+\])+)/u.exec(title)?.[1]??'';
}
export function sideEffectTitleGaps(title:string,context:RegressionTitleContext):string[]{
  if(!confirmedSideEffect(context))return [];
  const tags=openingTags(title);
  return (tags.match(/\[SideEffect\]/g)??[]).length===1 && !tags.includes('[Side Effect]')
    ?[]:['Confirmed current NG / previous OK requires [SideEffect] exactly once in the QA title tags'];
}
/** Draft preparation only: callers must never apply this to retained approval/published text. */
export function defaultSideEffectTitle(title:string,context:RegressionTitleContext):string{
  if(!confirmedSideEffect(context))return title;
  const tags=openingTags(title);
  if(!tags)return title;
  const next=tags.replace(/\[(?:SideEffect|Side Effect)\]/g,'')+'[SideEffect]';
  return title.replace(' - '+tags,' - '+next);
}
