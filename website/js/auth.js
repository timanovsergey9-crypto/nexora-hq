const RU = document.documentElement.lang === "ru";
const copy = RU ? {
  loading:"Подключаем защищённый аккаунт…", setup:"Сервис регистрации ещё не подключён. Интерфейс готов, но сначала нужно создать проект авторизации и добавить его публичные настройки.",
  signup:"Создать аккаунт", signin:"Войти", recovery:"Восстановить пароль", update:"Новый пароль",
  email:"Электронная почта", password:"Пароль", confirm:"Повторите пароль", name:"TIMANOV ID",
  subtitle:"Один аккаунт для доступа к Smart Shopping.", signupBtn:"Зарегистрироваться", signinBtn:"Войти",
  resetBtn:"Отправить ссылку", updateBtn:"Сохранить пароль", forgot:"Забыли пароль?",
  have:"Уже есть аккаунт? Войти", no:"Нет аккаунта? Зарегистрироваться",
  check:"Проверьте почту — отправили ссылку для подтверждения регистрации.",
  resetSent:"Если адрес зарегистрирован, на него придёт ссылка для восстановления пароля.",
  updated:"Пароль обновлён. Теперь можно войти.", signed:"Вы вошли в TIMANOV ID.",
  logout:"Выйти", access:"Smart Shopping", accessText:"Полный доступ к Smart Shopping будет доступен в этом аккаунте после подключения приложения.",
  mismatch:"Пароли не совпадают.", weak:"Пароль должен содержать не менее 8 символов.",
  invalid:"Проверьте email и пароль.", generic:"Не удалось выполнить действие. Попробуйте ещё раз.", eyeShow:"Показать пароль", eyeHide:"Скрыть пароль", emailRate:"Слишком много попыток. Подождите немного и попробуйте снова.", mailError:"Не удалось отправить письмо подтверждения. Проверьте настройки SMTP и статус домена в Resend.",
  back:"Назад ко входу", account:"Личный кабинет", terms:"Продолжая, вы соглашаетесь с условиями и политикой конфиденциальности."
} : {
  loading:"Connecting your secure account…", setup:"The account service is not connected yet. The interface is ready; first, the authentication project and its public settings must be configured.",
  signup:"Create account", signin:"Sign in", recovery:"Reset password", update:"New password",
  email:"Email address", password:"Password", confirm:"Confirm password", name:"TIMANOV ID",
  subtitle:"One account for access to Smart Shopping.", signupBtn:"Create account", signinBtn:"Sign in",
  resetBtn:"Send reset link", updateBtn:"Save password", forgot:"Forgot password?",
  have:"Already have an account? Sign in", no:"New to TIMANOV? Create account",
  check:"Check your inbox — we sent a confirmation link.",
  resetSent:"If this email is registered, a password reset link will arrive shortly.",
  updated:"Password updated. You can now sign in.", signed:"You are signed in to TIMANOV ID.",
  logout:"Sign out", access:"Smart Shopping", accessText:"Full Smart Shopping access will be available in this account once the app is connected.",
  mismatch:"Passwords do not match.", weak:"Password must be at least 8 characters.",
  invalid:"Check your email and password.", generic:"Something went wrong. Please try again.", eyeShow:"Show password", eyeHide:"Hide password", emailRate:"Too many attempts. Please wait a while and try again.", mailError:"The confirmation email could not be sent. Check the SMTP settings and your Resend domain status.",
  back:"Back to sign in", account:"Your account", terms:"By continuing, you agree to our Terms and Privacy Policy."
};
const $ = s => document.querySelector(s);
const card=$("#authCard"), notice=$("#authNotice"), form=$("#authForm"), message=$("#authMessage");
let client=null, mode="signin", currentUser=null;
function msg(value,error=false){const target=$("#signedIn").hidden?$("#authMessage"):$("#accountMessage");target.textContent=value||"";target.className="message"+(error?" error":"");}
function modeSet(next){mode=next;$("#authTitle").textContent=copy[next];$("#authSubmit").textContent=copy[{signup:"signupBtn",signin:"signinBtn",recovery:"resetBtn",update:"updateBtn"}[next]];$("#confirmField").hidden=next!=="signup";$("#passwordField").hidden=next==="recovery";$("#passwordField").querySelector("input").required=next!=="recovery";$("#confirmField input").required=next==="signup";$("#forgotLink").hidden=next!=="signin";$("#modeSwitch").textContent=next==="signin"?copy.no:copy.have;$("#modeSwitch").hidden=next==="recovery"||next==="update";$("#backLink").hidden=next!=="recovery";msg("");}
function showAccount(user){currentUser=user;$("#authForms").hidden=true;$("#signedIn").hidden=false;$("#accountEmail").textContent=user.email||"";$("#accountTitle").textContent=copy.account;$("#logoutBtn").textContent=copy.logout;$("#accountAccessTitle").textContent=copy.access;$("#accountAccessText").textContent=copy.accessText;}
function showForms(){currentUser=null;$("#authForms").hidden=false;$("#signedIn").hidden=true;}
function errorText(e){
  const raw=String(e?.message||e?.error_description||e?.status||"").trim();
  const s=raw.toLowerCase();
  if(s.includes("already registered")||s.includes("user already"))return RU?"Этот email уже зарегистрирован.":"This email is already registered.";
  if(s.includes("rate limit")||s.includes("too many requests"))return copy.emailRate;
  if(s.includes("error sending confirmation")||s.includes("smtp")||s.includes("email provider")||s.includes("sending email"))return copy.mailError;
  if(s.includes("invalid login")||s.includes("invalid email")||s.includes("password"))return copy.invalid;
  if(s.includes("network")||s.includes("fetch"))return RU?"Нет соединения с сервисом. Проверьте интернет и попробуйте снова.":"Could not reach the authentication service. Check your connection and try again.";
  return raw || copy.generic;
}
function setupPasswordToggles(){
  ["password","confirmPassword"].forEach(id=>{
    const input=$("#"+id); if(!input || input.parentElement.classList.contains("password-wrap"))return;
    const wrap=document.createElement("div"); wrap.className="password-wrap";
    input.parentNode.insertBefore(wrap,input); wrap.appendChild(input);
    const toggle=document.createElement("button"); toggle.type="button"; toggle.className="password-toggle";
    toggle.textContent="◉"; toggle.setAttribute("aria-label",copy.eyeShow); toggle.title=copy.eyeShow;
    toggle.addEventListener("click",()=>{
      const visible=input.type==="password"; input.type=visible?"text":"password";
      toggle.setAttribute("aria-label",visible?copy.eyeHide:copy.eyeShow);
      toggle.title=visible?copy.eyeHide:copy.eyeShow;
    });
    wrap.appendChild(toggle);
  });
}
async function start(){
  const cfg=window.TIMANOV_AUTH_CONFIG||{};
  if(!cfg.supabaseUrl||!cfg.supabaseAnonKey){notice.hidden=false;notice.textContent=copy.setup;$("#authLoading").hidden=true;$("#authForms").hidden=true;return;}
  try{
    const {createClient}=await import("https://esm.sh/@supabase/supabase-js@2");
    client=createClient(cfg.supabaseUrl,cfg.supabaseAnonKey,{auth:{flowType:"pkce",autoRefreshToken:true,persistSession:true,detectSessionInUrl:true}});
    // Register the auth listener before reading the session so recovery links
    // are not missed when Supabase processes the URL hash during initialization.
    let recoveryMode = new URLSearchParams(location.search).get("mode")==="update";
    client.auth.onAuthStateChange((event,session)=>{
      if(event==="PASSWORD_RECOVERY"){recoveryMode=true;showForms();modeSet("update");}
      else if(session?.user){showAccount(session.user);}
      else if(event==="SIGNED_OUT"){showForms();modeSet("signin");}
    });
    const {data,error}=await client.auth.getSession();if(error)throw error;
    $("#authLoading").hidden=true;
    if(recoveryMode){showForms();modeSet("update");}
    else if(data.session?.user)showAccount(data.session.user);
    else{showForms();modeSet("signin");}
  }catch(e){$("#authLoading").hidden=true;notice.hidden=false;notice.textContent=copy.generic;}
}
$("#modeSwitch").addEventListener("click",()=>modeSet(mode==="signin"?"signup":"signin"));
$("#forgotLink").addEventListener("click",()=>modeSet("recovery"));
$("#backLink").addEventListener("click",()=>modeSet("signin"));
form.addEventListener("submit",async e=>{
  e.preventDefault();if(!client)return;
  const email=$("#email").value.trim(),password=$("#password").value,confirm=$("#confirmPassword").value;
  const btn=$("#authSubmit");btn.disabled=true;msg(copy.loading);
  try{
    let result;
    if(mode==="signup"){
      if(password.length<8)throw new Error(copy.weak);if(password!==confirm)throw new Error(copy.mismatch);
      result=await client.auth.signUp({email,password,options:{emailRedirectTo:location.origin+(RU?"/ru/account/":"/account/")}});
      if(result.error)throw result.error;
      if(result.data.session)showAccount(result.data.session.user);else msg(copy.check);
    }else if(mode==="signin"){
      result=await client.auth.signInWithPassword({email,password});if(result.error)throw result.error;showAccount(result.data.user);msg(copy.signed);
    }else if(mode==="recovery"){
      result=await client.auth.resetPasswordForEmail(email,{redirectTo:location.origin+(RU?"/ru/account/":"/account/")+"?mode=update"});if(result.error)throw result.error;msg(copy.resetSent);
    }else if(mode==="update"){
      if(password.length<8)throw new Error(copy.weak);
      result=await client.auth.updateUser({password});if(result.error)throw result.error;modeSet("signin");msg(copy.updated);
    }
  }catch(err){msg(err.message===copy.weak||err.message===copy.mismatch?err.message:errorText(err),true);}
  finally{btn.disabled=false;}
});
$("#logoutBtn").addEventListener("click",async()=>{if(client){const {error}=await client.auth.signOut();if(error)msg(copy.generic,true);else{showForms();modeSet("signin");}}});
$("#emailLabel").textContent=copy.email;$("#passwordLabel").textContent=copy.password;$("#confirmLabel").textContent=copy.confirm;$("#subtitle").textContent=copy.subtitle;$("#termsText").textContent=copy.terms;
$("#forgotLink").textContent=copy.forgot;$("#backLink").textContent=copy.back;$("#loadingText").textContent=copy.loading;
$("#brandName").textContent=copy.name;setupPasswordToggles();start();
