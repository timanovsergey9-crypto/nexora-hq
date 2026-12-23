const json = (data, status = 200) => new Response(JSON.stringify(data), {status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/contact") return json({error:"Not found"},404);
    if (request.method !== "POST") return json({error:"Method not allowed"},405);
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return json({error:"Forbidden"},403);
    if (!env.RESEND_API_KEY) return json({error:"Email service is not configured"},503);
    if (Number(request.headers.get("Content-Length") || 0) > 12000) return json({error:"Message is too large"},413);
    let data;
    try { data = await request.json(); } catch { return json({error:"Invalid request"},400); }
    if (data && data._honey) return json({ok:true});
    const name=String(data?.name||"").trim().slice(0,100);
    const email=String(data?.email||"").trim().slice(0,160);
    const topic=String(data?.topic||"").trim().replace(/[\r\n]/g," ").slice(0,100);
    const message=String(data?.message||"").trim().slice(0,3000);
    if (!name || !topic || message.length<8 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({error:"Please check the form fields and try again"},400);
    const subject="NEXORA — "+topic;
    const text=["New message from the NEXORA website","","Name: "+name,"Reply email: "+email,"Topic: "+topic,"","Message:",message].join("\n");
    const html='<div style="font-family:Arial,sans-serif;line-height:1.6;color:#172033"><h2>New message from the NEXORA website</h2><p><strong>Name:</strong> '+escapeHtml(name)+'</p><p><strong>Reply email:</strong> '+escapeHtml(email)+'</p><p><strong>Topic:</strong> '+escapeHtml(topic)+'</p><hr><p style="white-space:pre-wrap">'+escapeHtml(message)+'</p></div>';
    let response;
    try {
      response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+env.RESEND_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({from:"NEXORA <onboarding@resend.dev>",to:["nexoraoff01@gmail.com"],reply_to:email,subject,text,html})});
    } catch(error) {
      console.error("Resend network error",error);
      return json({error:"Could not reach the email service. Please try again later."},502);
    }
    const result=await response.json().catch(()=>({}));
    if (!response.ok) {
      console.error("Resend API rejected the message",response.status,result);
      return json({error:"The email service could not send the message. Please try again later."},502);
    }
    return json({ok:true,id:result.id||null});
  }
};