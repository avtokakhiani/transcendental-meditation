export const PRIVATE_CRAWL_PATHS=['/admin','/api/','/*?*preview=','/*?*token='];
/** Repeat restrictions in each explicit group: robots groups do not inherit '*'. */
export function crawlerPolicy(){
 const publicRules={allow:['/','/api/media/'],disallow:PRIVATE_CRAWL_PATHS};
 return[{userAgent:'*',...publicRules},{userAgent:['Googlebot','Bingbot','OAI-SearchBot','ChatGPT-User','Claude-SearchBot','Claude-User','PerplexityBot','Perplexity-User','Applebot','Google-Extended'],...publicRules},
 {userAgent:['GPTBot','ClaudeBot','Applebot-Extended','__usage_ai-training'],disallow:'/'}];
}
