(() => {
  const api = () => window.MP7HarborBackend;
  const $ = (s, root=document) => root.querySelector(s);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  const avatars = ["⭐","🌴","🍄","🐢","👑","🎮","🚢","🐬","🌺","🧩","☀️","🦊"];
  let root, client, user, myProfile, tab="feed", activeProfile=null, activeProfileOwn=false, isOwner=false, isModerator=false, activeBan=null;
  const profileOnly = document.body.dataset.harborView === "profile";

  function mount(){
    if ($("#harborSocial")) return $("#harborSocial");
    root=document.createElement("div");
    root.id="harborSocial";
    root.className=profileOnly?"harbor-social hs-profile-only":"harbor-social";
    root.innerHTML=profileOnly
      ? '<div class="hs-profile-room"><img class="hs-profile-room-character hs-room-toadette" src="assets/characters/toadette-side.webp" alt="" aria-hidden="true"><img class="hs-profile-room-character hs-room-peach" src="assets/characters/peach-side.webp" alt="" aria-hidden="true"><section class="hs-profile-experience"><header class="hs-profile-top"><a class="hs-profile-wordmark" href="harbor.html"><svg viewBox="0 0 64 64" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#anchor-mark"></use></svg><span><b>COMMUNITY HARBOR</b><small>THE SOCIAL DECK</small></span></a><nav class="hs-profile-top-nav" aria-label="Main site navigation"><a href="index.html#home">Home</a><a href="index.html#boards">Board Plaza</a><a href="index.html#mods">Mods</a><a href="index.html#minigames">Minigames</a><a href="index.html#community">Community</a><a class="current" href="harbor.html">Harbor</a></nav><div class="hs-profile-top-actions"><a href="harbor.html#search"><span aria-hidden="true">⌕</span> Find players</a><a class="current" href="profile.html"><span aria-hidden="true">✦</span> My profile</a></div></header><div class="hs-profile-layout"><aside class="hs-profile-sidebar"><div class="hs-profile-sidebar-title"><span>YOUR PLAZA</span><svg viewBox="0 0 80 80" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#medal-star"></use></svg></div><a class="hs-profile-nav hs-nav-home" href="harbor.html#feed"><span class="hs-profile-nav-art"><svg viewBox="0 0 96 76" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#nav-home"></use></svg></span><span>Home feed</span><i>›</i></a><a class="hs-profile-nav hs-nav-friends" href="harbor.html#friends"><span class="hs-profile-nav-art"><svg viewBox="0 0 96 76" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#nav-friends"></use></svg></span><span>Friends</span><i>›</i></a><a class="hs-profile-nav hs-nav-search" href="harbor.html#search"><span class="hs-profile-nav-art"><svg viewBox="0 0 96 76" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#nav-search"></use></svg></span><span>Find players</span><i>›</i></a><a class="hs-profile-nav hs-nav-achievements" href="harbor.html#achievements"><span class="hs-profile-nav-art"><svg viewBox="0 0 96 76" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#nav-achievements"></use></svg></span><span>Achievements</span><i>›</i></a><a class="hs-profile-nav hs-nav-account active" href="profile.html"><span class="hs-profile-nav-art"><svg viewBox="0 0 96 76" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#nav-profile"></use></svg></span><span>My profile</span><i>★</i></a><a id="hsProfileModerationNav" class="hs-profile-nav hs-nav-moderation" href="harbor.html#moderation" hidden><span class="hs-profile-nav-art"><svg viewBox="0 0 96 76" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#nav-moderation"></use></svg></span><span>Moderation</span><i>›</i></a><div class="hs-profile-sidebar-note"><svg viewBox="0 0 80 80" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#medal-star"></use></svg><b>MAKE YOURSELF AT HOME</b><small>Your corner of the Community Harbor.</small></div><img class="hs-profile-sidebar-mascot" src="assets/characters/toadette-side.webp" alt="" aria-hidden="true"></aside><main class="hs-profile-main"><div class="hs-page" id="hsPage"><div class="hs-loading">Loading your player card…</div></div></main><aside class="hs-profile-right"><section class="hs-voyage-card"><div class="hs-voyage-heading"><span>YOUR VOYAGE</span><svg viewBox="0 0 80 80" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#medal-star"></use></svg></div><div id="hsMiniProfile"></div><div class="hs-voyage-footer"><span>⚓ COMMUNITY MEMBER</span><span>ONLINE</span></div></section><section class="hs-profile-notice"><div class="hs-notice-coin"><svg viewBox="0 0 44 44" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#coin"></use></svg></div><b>KEEP THE HARBOR FRIENDLY</b><p>Share your creations, cheer on other players, and keep private contact details off public posts.</p><a href="community-guidelines.html">Community Guidelines ›</a><div class="hs-profile-notice-art"><img src="assets/characters/toad-banner.webp" alt="" aria-hidden="true"><img src="assets/characters/toad-banner.webp" alt="" aria-hidden="true"></div></section><div class="hs-profile-right-sticker"><svg viewBox="0 0 120 120" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#good-games"></use></svg></div></aside></div><footer class="hs-profile-foot">COMMUNITY HARBOR <span>•</span> PLAYER CARD <span>•</span> FAN-MADE FOR THE PARTY</footer></section></div>'
      : '<div class="hs-shell"><header class="hs-top"><div class="hs-brand">⚓ <span>COMMUNITY HARBOR</span><small>THE SOCIAL DECK</small></div><div class="hs-top-actions"><button data-tab="search">⌕ Find players</button><a class="hs-top-link" href="profile.html">My Account</a></div></header><div class="hs-layout"><aside class="hs-sidebar"><button class="hs-nav active" data-tab="feed">🏠 <span>Home feed</span></button><button class="hs-nav" data-tab="friends">👥 <span>Friends</span></button><button class="hs-nav" data-tab="search">🔎 <span>Find players</span></button><button class="hs-nav" data-tab="achievements">🏅 <span>Achievements</span></button><a class="hs-nav" href="profile.html">⭐ <span>My Account</span></a><button class="hs-nav" id="hsModerationNav" data-tab="moderation" hidden>🛡️ <span>Moderation</span></button><div class="hs-side-note">A friendly place for creators, players, and builders.</div></aside><main class="hs-main"><div class="hs-page" id="hsPage"><div class="hs-loading">Loading your Harbor…</div></div></main><aside class="hs-right"><section class="hs-card"><div class="hs-card-kicker">YOUR VOYAGE</div><div id="hsMiniProfile"></div></section><section class="hs-card hs-guidelines"><b>Keep the Harbor friendly</b><p>Never post private contact details. Be respectful, report problems, and posts appear immediately; report anything that breaks the rules.</p><a href="community-guidelines.html">Community Guidelines ↗</a></section></aside></div></div>';
    (document.querySelector("#harborMount") || document.body).appendChild(root);
    root.addEventListener("click", handleClick);
    root.addEventListener("submit", handleSubmit);
    return root;
  }

  function show(){ mount(); load().catch(showError); }
  function page(html){ $("#hsPage",root).innerHTML=html; }
  function showError(error){ page('<div class="hs-empty"><h2>Harbor hit a snag</h2><p>'+esc(error.message||"Please try again.")+'</p><button class="hs-button" data-action="refresh">Try again</button></div>'); }

  async function load(){
    client=api().getClient();
    const session=await client.auth.getSession();
    user=session.data?.session?.user;
    if(!user){ page('<div class="hs-empty"><div>⚓</div><h2>Welcome to the Harbor</h2><p>Sign in to see your profile, meet other players, and join the community.</p><button class="hs-button" data-action="sign-in">Sign in</button></div>'); return; }
    const {data,error}=await client.from("profiles").select("*").eq("id",user.id).single();
    if(error) throw error;
    myProfile=data;
    isOwner=myProfile.role==="owner";
    isModerator=isOwner || myProfile.role==="moderator";
    const {data:ban,error:banError}=await client.from("harbor_bans").select("reason,expires_at,created_at").eq("user_id",user.id).maybeSingle();
    if(banError) throw banError;
    activeBan=ban && (!ban.expires_at || new Date(ban.expires_at).getTime()>Date.now()) ? ban : null;
    if(activeBan) { renderSuspended(); return; }
    const profileModerationNav=$("#hsProfileModerationNav",root);
    if(profileModerationNav) profileModerationNav.hidden=!isModerator;
    if(profileOnly){ renderMini(); await renderProfile(user.id,true); return; }
    const moderationNav=$("#hsModerationNav",root);
    if(moderationNav) moderationNav.hidden=!isModerator;
    renderMini();
    if(tab==="moderation" && isModerator) await renderModeration();
    else if(tab==="feed") await renderFeed();
    else if(tab==="profile") await renderProfile(user.id,true);
    else if(tab==="search") renderSearch();
    else if(tab==="friends") await renderFriends();
    else if(tab==="achievements") await renderAchievements(user.id,true);
  }

  function avatarMarkup(profile,className="hs-avatar"){
    return profile?.avatar_url
      ? '<img class="'+className+' hs-avatar-photo" src="'+esc(profile.avatar_url)+'" alt="" loading="lazy">'
      : '<span class="'+className+'">'+esc(profile?.avatar_emoji||"⭐")+'</span>';
  }

  function renderMini(earnedCount=null,totalCount=null){
    const miniProfile=$("#hsMiniProfile",root);
    if(!miniProfile) return;
    if(!profileOnly){
      miniProfile.innerHTML='<div class="hs-mini">'+avatarMarkup(myProfile,"hs-avatar")+'<div><b>'+esc(myProfile.display_name)+'</b><small>@'+esc(myProfile.username)+'</small></div></div><a class="hs-mini-link" href="profile.html">View player card →</a>';
      return;
    }
    const roleLabel=myProfile.role==="owner"?"Harbor Owner":myProfile.role==="moderator"?"Moderator":"Crew Member";
    const memberSince=myProfile.created_at?new Date(myProfile.created_at).toLocaleDateString(undefined,{month:"short",year:"numeric"}):"Joined the Harbor";
    const hasCounts=Number.isFinite(earnedCount)&&Number.isFinite(totalCount)&&totalCount>0;
    const progress=hasCounts?Math.round(Math.min(earnedCount,totalCount)/totalCount*100):0;
    const progressText=hasCounts?earnedCount+" / "+totalCount:"—";
    const progressCaption=hasCounts?(earnedCount===totalCount?"The trophy cabinet is complete!":progress+"% of Harbor achievements collected"):"Your Harbor milestones will appear here.";
    miniProfile.innerHTML='<div class="hs-mini">'+avatarMarkup(myProfile,"hs-avatar")+'<div><b>'+esc(myProfile.display_name)+'</b><small>@'+esc(myProfile.username)+'</small></div></div><div class="hs-voyage-rank"><span>CREW STATUS</span><b>'+roleLabel+'</b></div><div class="hs-voyage-progress"><div class="hs-voyage-progress-label"><span>ACHIEVEMENTS</span><b>'+progressText+'</b></div><div class="hs-voyage-progress-track"><span style="width:'+progress+'%"></span></div><small>'+progressCaption+'</small></div><div class="hs-voyage-member">MEMBER SINCE <b>'+esc(memberSince)+'</b></div><a class="hs-mini-link" href="profile.html">View player card <span>→</span></a>';
  }

  function setTab(next){
    if(next==="moderation" && !isModerator) return;
    tab=next;
    if(window.location.hash!=="#"+next) window.history.replaceState(null,"","#"+next);
    root.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===next));
    load().catch(showError);
  }


  function renderSuspended(){
    page('<div class="hs-empty hs-suspended"><div>⚓</div><h2>Harbor access paused</h2><p>Your account currently has a community suspension. You can still sign in and manage your account, but posting, commenting, reactions, follows, and friend requests are unavailable.</p><div class="hs-ban-reason"><b>Reason provided</b><p>'+esc(activeBan.reason||"No reason provided.")+'</p></div><p class="hs-muted">Created '+new Date(activeBan.created_at).toLocaleDateString()+(activeBan.expires_at?' · Expires '+new Date(activeBan.expires_at).toLocaleDateString():' · No expiration set')+'. Contact the site owner through the published support channel if you believe this is a mistake.</p><button class="hs-back" data-action="signout">Sign out</button></div>');
  }

  async function renderModeration(){
    if(!isModerator) throw new Error("Moderator access is required to view the report desk.");
    page('<div class="hs-heading"><div><div class="hs-kicker">PARTY PLAZA SAFETY DESK</div><h1>Reported content</h1><p>Posts publish immediately. Only reported items enter this queue.</p></div><span class="hs-pill">🛡 '+(isOwner?'OWNER':'MODERATOR')+'</span></div><div class="hs-moderation-grid"><section class="hs-mod-section hs-mod-reports"><h2>⚑ Reports needing attention</h2><div id="hsOpenReports" class="hs-mod-list">Loading reports…</div></section></div>');
    const {data:reports,error}=await client.from("harbor_reports").select("id,reporter_id,target_type,target_id,reason,details,created_at,review_status,reporter:profiles!harbor_reports_reporter_id_fkey(username,display_name)").eq("review_status","open").order("created_at",{ascending:true}).limit(100);
    if(error) throw error;
    const cards=await Promise.all((reports||[]).map(async r=>{
      let target='<p class="hs-muted">The reported item is no longer available.</p>';
      let action="";
      if(r.target_type==="post"){
        const q=await client.from("harbor_posts").select("id,author_id,body,status,post_kind,author:profiles!harbor_posts_author_id_fkey(username,display_name)").eq("id",r.target_id).maybeSingle();
        if(q.error) throw q.error;
        if(q.data){
          target='<div class="hs-reported-content"><small>POST · '+esc(q.data.post_kind)+' · '+esc(q.data.author?.display_name||"Member")+' (@'+esc(q.data.author?.username||"crew")+')</small><p>'+esc(q.data.body)+'</p><small>Status: '+esc(q.data.status)+'</small></div>';
          if(q.data.status==="approved") action+='<button class="hs-button hs-danger" data-remove-post="'+q.data.id+'">Hide post</button>';
        }
      }else if(r.target_type==="comment"){
        const q=await client.from("harbor_comments").select("id,post_id,author_id,body,status,author:profiles!harbor_comments_author_id_fkey(username,display_name)").eq("id",r.target_id).maybeSingle();
        if(q.error) throw q.error;
        if(q.data){
          target='<div class="hs-reported-content"><small>COMMENT · '+esc(q.data.author?.display_name||"Member")+' (@'+esc(q.data.author?.username||"crew")+')</small><p>'+esc(q.data.body)+'</p><small>Status: '+esc(q.data.status)+'</small></div>';
          if(q.data.status==="approved") action+='<button class="hs-button hs-danger" data-remove-comment="'+q.data.id+'">Hide comment</button>';
        }
      }else if(r.target_type==="profile"){
        const q=await client.from("profiles").select("id,username,display_name,bio").eq("id",r.target_id).maybeSingle();
        if(q.error) throw q.error;
        if(q.data){
          target='<div class="hs-reported-content"><small>PLAYER PROFILE</small><p><b>'+esc(q.data.display_name)+' (@'+esc(q.data.username)+')</b></p><p>'+esc(q.data.bio||"No bio")+'</p></div>';
          if(isOwner) action+='<button class="hs-button hs-danger" data-ban="'+q.data.id+'">Ban member</button>';
        }
      }
      return '<article class="hs-mod-item"><div class="hs-mod-meta"><b>'+esc(r.reason)+'</b><span>'+new Date(r.created_at).toLocaleString()+'</span></div><p>Reported '+esc(r.target_type)+' · by @'+esc(r.reporter?.username||"member")+'</p>'+target+(r.details?'<p class="hs-report-details">'+esc(r.details)+'</p>':'')+'<div class="hs-mod-actions">'+action+'<button class="hs-button" data-review-report="'+r.id+'" data-decision="resolved">Mark reviewed</button><button class="hs-button hs-secondary" data-review-report="'+r.id+'" data-decision="dismissed">Dismiss report</button></div></article>';
    }));
    $("#hsOpenReports",root).innerHTML=cards.length?cards.join(""):'<div class="hs-empty"><div>🎉</div><h3>All clear!</h3><p>No reports are waiting for review.</p></div>';
  }
  async function renderFeed(){
    page('<div class="hs-heading"><div><div class="hs-kicker">WELCOME TO THE PARTY PLAZA</div><h1>Community board</h1><p>See what the crew is playing, building, and sharing.</p></div><span class="hs-pill">✦ ONLINE</span></div><form class="hs-compose" data-form="post"><div class="hs-compose-head">'+avatarMarkup(myProfile,"hs-avatar")+'<div><b>'+esc(myProfile.display_name)+'</b><small>@'+esc(myProfile.username)+'</small></div></div><textarea name="body" maxlength="400" required placeholder="What’s happening in your party? Share an idea, a project, or a question…"></textarea><div class="hs-compose-bottom"><select name="post_kind" aria-label="Post type"><option value="journal">Play journal</option><option value="discussion">Discussion</option><option value="showcase">Creator showcase</option></select><span>Posts appear right away. Report anything that breaks the rules.</span><button class="hs-button" type="submit">Post to plaza ✦</button></div><p class="hs-feedback"></p></form><div class="hs-feed" id="hsFeed"><div class="hs-loading">Loading posts…</div></div>');
    const {data:posts,error}=await client.from("harbor_posts").select("id,author_id,body,post_kind,created_at,author:profiles!harbor_posts_author_id_fkey(username,display_name,avatar_emoji,avatar_url)").eq("status","approved").order("created_at",{ascending:false}).limit(40);
    if(error) throw error;
    if(!posts.length){ $("#hsFeed",root).innerHTML='<div class="hs-empty"><div>🌊</div><h3>The board is waiting for the party!</h3><p>No one has posted yet. Start the conversation and the crew will see it straight away.</p></div>'; return; }
    const ids=posts.map(p=>p.id);
    const [{data:reactions},{data:comments}]=await Promise.all([
      client.from("harbor_reactions").select("post_id,user_id").in("post_id",ids),
      client.from("harbor_comments").select("post_id").in("post_id",ids).eq("status","approved")
    ]);
    $("#hsFeed",root).innerHTML=posts.map(p=>{
      const profile=p.author||{};
      const likes=(reactions||[]).filter(r=>r.post_id===p.id);
      const reacted=likes.some(r=>r.user_id===user.id);
      const count=(comments||[]).filter(c=>c.post_id===p.id).length;
      return '<article class="hs-post" data-post="'+p.id+'"><div class="hs-post-head"><button class="hs-author" data-profile="'+p.author_id+'">'+avatarMarkup(profile,"hs-avatar")+'<span><b>'+esc(profile.display_name||"Harbor creator")+'</b><small>@'+esc(profile.username||"crew")+' · '+new Date(p.created_at).toLocaleString()+'</small></span></button><span class="hs-post-type">'+esc(p.post_kind)+'</span><button class="hs-report" data-report="'+p.id+'" data-report-type="post" aria-label="Report post">⚑</button></div><p class="hs-post-body">'+esc(p.body).replace(/\n/g,"<br>")+'</p><div class="hs-post-actions"><button data-react="'+p.id+'" class="'+(reacted?"reacted":"")+'">⭐ Yeah! <b>'+likes.length+'</b></button><button data-comments="'+p.id+'">💬 Comments <b>'+count+'</b></button></div></article>';
    }).join("");
  }

  async function renderProfile(id,own=false){
    const {data:profile,error}=await client.from("profiles").select("*").eq("id",id).single();
    if(error) throw error;
    activeProfile=profile; activeProfileOwn=own;
    let targetBan=null;
    if(isOwner&&!own){
      const banResult=await client.from("harbor_bans").select("user_id,reason,expires_at").eq("user_id",id).maybeSingle();
      if(banResult.error) throw banResult.error;
      targetBan=banResult.data;
    }
    const [{count:followers},{count:following},{count:friends},{data:posts},{data:earned},{data:allAwards}]=await Promise.all([
      client.from("harbor_follows").select("*",{count:"exact",head:true}).eq("following_id",id),
      client.from("harbor_follows").select("*",{count:"exact",head:true}).eq("follower_id",id),
      client.from("harbor_friend_requests").select("*",{count:"exact",head:true}).or('and(requester_id.eq.'+id+',status.eq.accepted),and(recipient_id.eq.'+id+',status.eq.accepted)'),
      client.from("harbor_posts").select("id,body,post_kind,status,created_at").eq("author_id",id).eq("status","approved").order("created_at",{ascending:false}).limit(20),
      client.from("harbor_user_achievements").select("achievement_id,awarded_at").eq("user_id",id),
      client.from("harbor_achievements").select("*")
    ]);
    let relation="";
    if(!own){
      const [{data:follow},{data:request}]=await Promise.all([
        client.from("harbor_follows").select("follower_id").eq("follower_id",user.id).eq("following_id",id).maybeSingle(),
        client.from("harbor_friend_requests").select("id,status,requester_id,recipient_id").or('and(requester_id.eq.'+user.id+',recipient_id.eq.'+id+'),and(requester_id.eq.'+id+',recipient_id.eq.'+user.id+')').maybeSingle()
      ]);
      relation='<div class="hs-profile-buttons"><button class="hs-button" data-follow="'+id+'" data-following="'+(!!follow)+'">'+(follow?'Following ✓':'＋ Follow')+'</button>'+(request?'<span class="hs-status">'+(request.status==="accepted"?"Friends ✓":request.requester_id===user.id?"Request sent":"Incoming request")+'</span>':'<button class="hs-button hs-secondary" data-friend="'+id+'">Add friend</button>')+'<button class="hs-report" data-report="'+id+'" data-report-type="profile">⚑ Report</button></div>';
      if(request?.status==="pending"&&request.recipient_id===user.id) relation=relation.replace('</div>','<button class="hs-button" data-accept="'+request.id+'">Accept request</button></div>');
      if(isOwner) relation=relation.replace('</div>',''+(targetBan?'<button class="hs-button hs-secondary" data-unban="'+id+'">Remove ban</button>':'<button class="hs-button hs-danger" data-ban="'+id+'">Ban member</button>')+'</div>');
    }
    const awards=(earned||[]).map(a=>(allAwards||[]).find(x=>x.id===a.achievement_id)).filter(Boolean);
    const earnedIds=new Set((earned||[]).map(a=>a.achievement_id));
    const postIds=(posts||[]).map(p=>p.id);
    let postReactions=[],postComments=[];
    if(postIds.length){
      const [rr,cr]=await Promise.all([
        client.from("harbor_reactions").select("post_id,user_id").in("post_id",postIds),
        client.from("harbor_comments").select("post_id").in("post_id",postIds).eq("status","approved")
      ]);
      if(rr.error) throw rr.error;
      if(cr.error) throw cr.error;
      postReactions=rr.data||[]; postComments=cr.data||[];
    }
    if(profileOnly&&own) renderMini(awards.length,(allAwards||[]).length);
    const medalFallback=["medal-star","medal-dice","medal-mushroom","medal-coin","medal-shell","medal-crown","medal-ship","medal-chat"];
    const medalFor=(award,index)=>{
      const clue=(String(award.id||"")+" "+String(award.title||"")+" "+String(award.description||"")).toLowerCase();
      if(/conversation|discussion|comment|friend|social/.test(clue)) return "medal-chat";
      if(/board|dice|minigame|game|play/.test(clue)) return "medal-dice";
      if(/mushroom|toad|crew/.test(clue)) return "medal-mushroom";
      if(/coin|star|collect|point/.test(clue)) return "medal-coin";
      if(/ship|harbor|voyage|sail/.test(clue)) return "medal-ship";
      return medalFallback[index%medalFallback.length];
    };
    const awardMarkup=(allAwards||[]).map((a,index)=>{
      const unlocked=earnedIds.has(a.id);
      const icon=medalFor(a,index);
      return '<article class="hs-award-medal '+(unlocked?'unlocked':'locked')+'" title="'+esc(a.description)+'"><span class="hs-award-seal"><svg viewBox="0 0 80 80" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#'+icon+'"></use></svg></span><b>'+esc(a.title)+'</b></article>';
    }).join("")||'<div class="hs-profile-empty hs-award-empty"><svg viewBox="0 0 96 76" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#nav-achievements"></use></svg><b>The trophy cabinet is ready.</b><small>Harbor milestones will appear here as you explore.</small></div>';
    const userPosts=(posts||[]).map(p=>{
      const likes=postReactions.filter(r=>r.post_id===p.id);
      const reacted=likes.some(r=>r.user_id===user.id);
      const replies=postComments.filter(c=>c.post_id===p.id).length;
      const kind=String(p.post_kind||"journal").toLowerCase();
      const art=kind.includes("showcase")?"post-showcase":kind.includes("discussion")?"post-discussion":kind.includes("journal")?"post-journal":"post-map";
      return '<article class="hs-profile-post" data-post="'+p.id+'"><div class="hs-post-art"><svg viewBox="0 0 100 86" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#'+art+'"></use></svg><small>'+esc(p.post_kind||"Harbor post")+'</small></div><div class="hs-post-content"><div class="hs-profile-post-meta"><span>'+esc(p.post_kind)+'</span><time datetime="'+esc(p.created_at)+'">'+new Date(p.created_at).toLocaleDateString()+'</time></div><p>'+esc(p.body).replace(/\n/g,"<br>")+'</p><div class="hs-profile-post-actions"><button data-react="'+p.id+'" class="'+(reacted?'reacted':'')+'" aria-pressed="'+reacted+'"><svg viewBox="0 0 32 32" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#reaction-star"></use></svg> Yep! <b>'+likes.length+'</b></button><button data-comments="'+p.id+'"><svg viewBox="0 0 32 32" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#reaction-chat"></use></svg> Comments <b>'+replies+'</b></button></div></div></article>';
    }).join("")||'<div class="hs-profile-empty"><svg viewBox="0 0 100 86" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#post-map"></use></svg><b>No posts on this profile yet.</b><small>When this player shares something with the Harbor, it will appear here.</small></div>';
    const coverImage=profile.cover_url?'<img class="hs-profile-cover-image" src="'+esc(profile.cover_url)+'" alt="" loading="lazy">':'<img class="hs-profile-cover-image" src="assets/profile/harbor-board-banner.svg" alt="" loading="lazy">';
    const profileAvatar=profile.avatar_url?'<img class="hs-profile-avatar hs-avatar-photo" src="'+esc(profile.avatar_url)+'" alt="'+esc(profile.display_name)+'" loading="lazy">':'<span class="hs-profile-avatar">'+esc(profile.avatar_emoji||"⭐")+'</span>';
    const framedAvatar='<span class="hs-profile-avatar-frame"><span class="hs-frame-star" aria-hidden="true">✦</span>'+profileAvatar+'</span>';

    const passHashInput=String(profile.id||profile.username||"harbor");
    let passHash=2166136261;
    for(let passIndex=0;passIndex<passHashInput.length;passIndex++){passHash^=passHashInput.charCodeAt(passIndex);passHash=Math.imul(passHash,16777619);}
    const passCode="HBR-"+(passHash>>>0).toString(36).toUpperCase().padStart(7,"0");
    const passRole=profile.role==="owner"?"HARBOR CAPTAIN":profile.role==="moderator"?"HARBOR MODERATOR":"HARBOR CREW";
    const passMemberSince=profile.created_at?new Date(profile.created_at).toLocaleDateString(undefined,{month:"long",year:"numeric"}):"A Harbor original";
    const passAvatar=profile.avatar_url?'<img class="hs-pass-avatar-img" src="'+esc(profile.avatar_url)+'" alt="" loading="lazy">':'<span class="hs-pass-avatar-emoji">'+esc(profile.avatar_emoji||"⭐")+'</span>';
    const passMedals=awards.slice(0,3).map((a,index)=>'<span class="hs-pass-medal" title="'+esc(a.title)+'"><svg viewBox="0 0 80 80" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#'+medalFor(a,index)+'"></use></svg><b>'+esc(a.title)+'</b></span>').join("")||'<span class="hs-pass-no-medals">Your first medal is waiting aboard.</span>';
    const passMarkup=`
      <section class="hs-pass-deck" aria-label="Harbor Pass">
        <div class="hs-pass-deck-heading">
          <div><span class="hs-pass-kicker">YOUR COMMUNITY IDENTIFICATION</span><h2>Harbor Pass</h2></div>
          <span class="hs-pass-deck-hint"><svg viewBox="0 0 64 64" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#anchor-mark"></use></svg> FLIP TO EXPLORE</span>
        </div>
        <div class="hs-pass-card-stage">
          <article class="hs-pass-card" id="hsHarborPassCard" data-pass-code="${esc(passCode)}" data-pass-flipped="false" aria-label="Interactive Harbor Pass for ${esc(profile.display_name)}">
            <div class="hs-pass-card-inner">
              <section class="hs-pass-face hs-pass-front" aria-hidden="false">
                <div class="hs-pass-front-pattern" aria-hidden="true"></div>
                <div class="hs-pass-front-header">
                  <span class="hs-pass-brand"><svg viewBox="0 0 64 64" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#anchor-mark"></use></svg><span><b>COMMUNITY HARBOR</b><small>PLAYER IDENTIFICATION</small></span></span>
                  <span class="hs-pass-ship-label">S.S. PARTY <small>CREW &amp; GUEST PASS</small></span>
                </div>
                <div class="hs-pass-front-main">
                  <div class="hs-pass-avatar-frame">${passAvatar}<span class="hs-pass-avatar-corner" aria-hidden="true">✦</span></div>
                  <div class="hs-pass-nameplate">
                    <small>PASSENGER NAME</small>
                    <strong>${esc(profile.display_name)}</strong>
                    <span>@${esc(profile.username)}</span>
                    <b class="hs-pass-role">${esc(passRole)}</b>
                  </div>
                  <img class="hs-pass-crest" src="assets/profile/harbor-pass-crest.svg" alt="" aria-hidden="true">
                </div>
                <div class="hs-pass-front-footer">
                  <div class="hs-pass-number"><small>PASS NUMBER</small><b>${esc(passCode)}</b></div>
                  <div class="hs-pass-barcode" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
                  <div class="hs-pass-all-aboard"><b>ALL ABOARD!</b><small>THE COMMUNITY HARBOR</small></div>
                </div>
                <button class="hs-pass-stamp" type="button" data-pass-stamp aria-pressed="false" aria-label="Celebrate your Harbor crew badge"><svg viewBox="0 0 80 80" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#medal-ship"></use></svg><span>HARBOR<br>CREW</span></button>
              </section>
              <section class="hs-pass-face hs-pass-back" aria-hidden="true" inert>
                <div class="hs-pass-back-top"><span><small>COMMUNITY HARBOR</small><b>MEMBER MANIFEST</b></span><img src="assets/profile/harbor-pass-crest.svg" alt="" aria-hidden="true"></div>
                <div class="hs-pass-stat-grid">
                  <div><small>FRIENDS</small><b>${Number(friends)||0}</b></div>
                  <div><small>FOLLOWERS</small><b>${Number(followers)||0}</b></div>
                  <div><small>RECENT POSTS</small><b>${(posts||[]).length}</b></div>
                  <div><small>MEDALS EARNED</small><b>${awards.length}</b></div>
                </div>
                <div class="hs-pass-back-lower">
                  <div class="hs-pass-member-since"><small>SAILED INTO THE HARBOR</small><b>${esc(passMemberSince)}</b><span>${esc(passRole)}</span></div>
                  <div class="hs-pass-earned-medals"><small>MEDALS ON THIS PASS</small><div>${passMedals}</div></div>
                </div>
                <div class="hs-pass-back-footer"><span>PASS CODE · ${esc(passCode)}</span><span>COMMUNITY IDENTITY ONLY · NOT A LOGIN KEY</span></div>
              </section>
            </div>
          </article>
        </div>
        <div class="hs-pass-controls">
          <button class="hs-pass-action hs-pass-flip-button" type="button" data-pass-flip aria-controls="hsHarborPassCard" aria-pressed="false">Flip for member details <span aria-hidden="true">↻</span></button>
          <button class="hs-pass-action hs-pass-copy-button" type="button" data-pass-copy-code>Copy pass code <span aria-hidden="true">▣</span></button>
          <span class="hs-pass-status" data-pass-status role="status" aria-live="polite">Your pass is ready for boarding.</span>
        </div>
        <p class="hs-pass-caption">A little piece of your Harbor identity. Your pass displays public profile details and does not unlock accounts or private areas.</p>
      </section>`;
    page('<article class="hs-profile-card hs-theme-'+esc(profile.profile_theme||"sunshine")+'"><div class="hs-profile-cover">'+coverImage+'<div class="hs-profile-cover-title"><small>PLAYER PROFILE</small><strong>'+esc(profile.display_name)+'</strong><span>✦ THE COMMUNITY HARBOR ✦</span></div><div class="hs-profile-cover-sticker"><svg viewBox="0 0 96 76" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#nav-profile"></use></svg> PLAYER CARD</div></div><div class="hs-profile-body"><div class="hs-profile-title"><div class="hs-profile-identity">'+framedAvatar+'<div><h1>'+esc(profile.display_name)+'</h1><span>@'+esc(profile.username)+'</span>'+(profile.role==="owner"?'<span class="hs-owner-badge">⚓ HARBOR OWNER</span>':profile.role==="moderator"?'<span class="hs-owner-badge">🛡 MODERATOR</span>':'')+'</div></div>'+(own?'<button class="hs-button hs-secondary" data-action="edit-profile">✎ Customize player card</button>':relation)+'</div><p class="hs-bio">'+esc(profile.bio||"This creator hasn’t written a bio yet.")+'</p><div class="hs-stats"><span><svg viewBox="0 0 96 76" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#nav-friends"></use></svg><b>'+(friends||0)+'</b> Friends</span><span><svg viewBox="0 0 80 80" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#medal-star"></use></svg><b>'+(followers||0)+'</b> Followers</span><span><svg viewBox="0 0 80 80" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#medal-chat"></use></svg><b>'+(following||0)+'</b> Following</span></div>'+passMarkup+'<section class="hs-trophy-room"><div class="hs-section-ribbon"><span><svg viewBox="0 0 96 76" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#nav-achievements"></use></svg> ACHIEVEMENTS</span><b>'+awards.length+' / '+(allAwards||[]).length+' UNLOCKED</b></div><div class="hs-award-row">'+awardMarkup+'</div></section><section class="hs-profile-activity"><div class="hs-profile-activity-heading"><h3><svg viewBox="0 0 100 86" aria-hidden="true"><use href="assets/profile/harbor-ui.svg?v=harbor-local-icons-1#post-showcase"></use></svg> Recent Posts</h3><span>'+(posts||[]).length+' SHARED</span></div><div class="hs-profile-post-list">'+userPosts+'</div></section></div></article>');
  }

  function renderSearch(){
    page('<div class="hs-heading"><div><div class="hs-kicker">MEET THE CREW</div><h1>Find players</h1><p>Search public creator profiles by username or display name.</p></div></div><form class="hs-search" data-form="search"><input name="query" maxlength="40" placeholder="Search usernames or creators…" required><button class="hs-button">Search</button></form><div id="hsSearchResults" class="hs-results"><p class="hs-muted">Enter a name to find Harbor creators.</p></div>');
  }

  async function renderFriends(){
    const {data:requests,error}=await client.from("harbor_friend_requests").select("id,requester_id,recipient_id,status,created_at").or('requester_id.eq.'+user.id+',recipient_id.eq.'+user.id).order("created_at",{ascending:false}).limit(60);
    if(error) throw error;
    const ids=[...new Set((requests||[]).flatMap(r=>[r.requester_id,r.recipient_id]).filter(id=>id!==user.id))];
    const {data:profiles}=ids.length?await client.from("profiles").select("id,username,display_name,avatar_emoji,avatar_url").in("id",ids):{data:[]};
    const byId=Object.fromEntries((profiles||[]).map(p=>[p.id,p]));
    const incoming=(requests||[]).filter(r=>r.recipient_id===user.id&&r.status==="pending");
    const friends=(requests||[]).filter(r=>r.status==="accepted");
    const card=(r,actions="")=>{const other=byId[r.requester_id===user.id?r.recipient_id:r.requester_id]||{};return '<div class="hs-person">'+avatarMarkup(other,"hs-avatar")+'<div><b>'+esc(other.display_name||"Harbor creator")+'</b><small>@'+esc(other.username||"crew")+'</small></div><button class="hs-button hs-secondary" data-profile="'+(r.requester_id===user.id?r.recipient_id:r.requester_id)+'">View</button>'+actions+'</div>';};
    page('<div class="hs-heading"><div><div class="hs-kicker">YOUR CREW</div><h1>Friends & requests</h1><p>Build your circle around shared projects and good conversations.</p></div></div><h3>Incoming requests</h3>'+(incoming.length?incoming.map(r=>card(r,'<button class="hs-button" data-accept="'+r.id+'">Accept</button><button class="hs-report" data-decline="'+r.id+'">Decline</button>')).join(""):'<p class="hs-muted">No new friend requests.</p>')+'<h3>Friends</h3>'+(friends.length?friends.map(r=>card(r)).join(""):'<p class="hs-muted">Your crew list is empty so far. Find players to add friends.</p>'));
  }

  async function renderAchievements(id,own=false){
    const [{data:all},{data:earned}]=await Promise.all([
      client.from("harbor_achievements").select("*").order("title"),
      client.from("harbor_user_achievements").select("achievement_id,awarded_at").eq("user_id",id)
    ]);
    const have=new Set((earned||[]).map(a=>a.achievement_id));
    page('<div class="hs-heading"><div><div class="hs-kicker">YOUR TROPHY CABINET</div><h1>Achievements</h1><p>Little milestones from your time around the Harbor.</p></div></div><div class="hs-achievements">'+(all||[]).map(a=>'<article class="hs-achievement '+(have.has(a.id)?"earned":"locked")+'"><span>'+esc(a.icon)+'</span><div><b>'+esc(a.title)+'</b><p>'+esc(a.description)+'</p><small>'+(have.has(a.id)?"Unlocked":"Not unlocked yet")+'</small></div></article>').join("")+'</div>');
  }

  async function showComments(postId,returnToProfile=false){
    const {data:comments,error}=await client.from("harbor_comments").select("id,author_id,body,created_at,author:profiles!harbor_comments_author_id_fkey(username,display_name,avatar_emoji,avatar_url)").eq("post_id",postId).eq("status","approved").order("created_at");
    if(error) throw error;
    const html=(comments||[]).map(c=>'<div class="hs-comment">'+avatarMarkup(c.author,"hs-avatar")+'<div><b>'+esc(c.author?.display_name||"Crew member")+'</b><small>@'+esc(c.author?.username||"crew")+'</small><p>'+esc(c.body)+'</p></div><button class="hs-report" data-report="'+c.id+'" data-report-type="comment" aria-label="Report comment">⚑</button></div>').join("")||'<p class="hs-muted">No comments yet.</p>';
    const back=returnToProfile?'<button class="hs-back" data-action="back-profile">← Back to player card</button>':'<button class="hs-back" data-tab="feed">← Back to feed</button>';
    page(back+'<h1>Post conversation</h1>'+html+'<form class="hs-comment-form" data-form="comment" data-post-id="'+postId+'"><textarea name="body" maxlength="240" required placeholder="Add a friendly comment…"></textarea><button class="hs-button">Submit comment</button><p class="hs-muted">Comments appear right away. Report anything that breaks the rules.</p><p class="hs-feedback"></p></form>');
  }

  async function handleSubmit(event){
    const form=event.target.closest("form[data-form]");
    if(!form) return;
    event.preventDefault();
    const fd=new FormData(form);
    const feedback=$(".hs-feedback",form);
    const button=form.querySelector("button[type=submit],button:not([type])");
    if(button){button.disabled=true;button.textContent="Sending…";}
    try{
      if(form.dataset.form==="post"){
        const body=String(fd.get("body")||"").trim();
        if(!body||body.length>400) throw new Error("Posts must be 1–400 characters.");
        const {error}=await client.from("harbor_posts").insert({author_id:user.id,body,post_kind:fd.get("post_kind"),status:"approved"});
        if(error) throw error;
        form.reset();
        if(feedback) feedback.textContent="Posted! Your post is now live on the plaza.";
      } else if(form.dataset.form==="search"){
        const q=String(fd.get("query")||"").trim().replace(/[^a-zA-Z0-9_ ]/g," ");
        if(q.length<2) throw new Error("Enter at least two characters.");
        const {data,error}=await client.from("profiles").select("id,username,display_name,avatar_emoji,avatar_url,bio").or('username.ilike.%'+q+'%,display_name.ilike.%'+q+'%').neq("id",user.id).limit(25);
        if(error) throw error;
        $("#hsSearchResults",root).innerHTML=data.length?data.map(p=>'<div class="hs-person">'+avatarMarkup(p,"hs-avatar")+'<div><b>'+esc(p.display_name)+'</b><small>@'+esc(p.username)+'</small><p>'+esc(p.bio||"")+'</p></div><button class="hs-button" data-profile="'+p.id+'">View profile</button></div>').join(""):'<p class="hs-muted">No creators found.</p>';
      } else if(form.dataset.form==="comment"){
        const body=String(fd.get("body")||"").trim();
        if(!body||body.length>240) throw new Error("Comments must be 1–240 characters.");
        const {error}=await client.from("harbor_comments").insert({post_id:form.dataset.postId,author_id:user.id,body,status:"approved"});
        if(error) throw error;
        feedback.textContent="Comment posted.";
        form.reset();
      } else if(form.dataset.form==="edit"){
        const username=String(fd.get("username")||"").trim().toLowerCase();
        const display_name=String(fd.get("display_name")||"").trim();
        const bio=String(fd.get("bio")||"").trim();
        const avatar_emoji=String(fd.get("avatar_emoji")||"⭐");
        const profile_theme=String(fd.get("profile_theme")||"sunshine");
        if(!/^[a-z0-9_]{3,20}$/.test(username)) throw new Error("Username must use 3–20 letters, numbers, or underscores.");
        if(!display_name||display_name.length>24) throw new Error("Display name must be 1–24 characters.");
        if(bio.length>160) throw new Error("Bio must be 160 characters or fewer.");
        if(!avatars.includes(avatar_emoji)) throw new Error("Choose one of the available profile icons.");
        if(!["sunshine","ocean","coral","berry"].includes(profile_theme)) throw new Error("Choose a valid profile color.");
        const avatarFile=fd.get("avatar_file");
        const coverFile=fd.get("cover_file");
        const update={username,display_name,bio,avatar_emoji,profile_theme};
        const oldAvatar=myProfile.avatar_url||null;
        const oldCover=myProfile.cover_url||null;
        if(avatarFile && avatarFile.size) update.avatar_url=await uploadProfileImage(avatarFile,"avatar");
        else if(fd.get("remove_avatar")==="on") update.avatar_url=null;
        if(coverFile && coverFile.size) update.cover_url=await uploadProfileImage(coverFile,"cover");
        else if(fd.get("remove_cover")==="on") update.cover_url=null;
        const {error}=await client.from("profiles").update(update).eq("id",user.id);
        if(error) throw error;
        if(update.avatar_url!==undefined && oldAvatar && oldAvatar!==update.avatar_url) await removeOwnProfileImage(oldAvatar);
        if(update.cover_url!==undefined && oldCover && oldCover!==update.cover_url) await removeOwnProfileImage(oldCover);
        const refreshed=await client.from("profiles").select("*").eq("id",user.id).single();
        if(refreshed.error) throw refreshed.error;
        myProfile=refreshed.data;
        renderMini();
        await renderProfile(user.id,true);
      }
    }catch(error){if(feedback) feedback.textContent=error.message||"Something went wrong.";}
    finally{if(button){button.disabled=false;button.textContent=form.dataset.form==="post"?"Post to plaza ✦":form.dataset.form==="comment"?"Submit comment":form.dataset.form==="edit"?"Save player card":"Search";}}
  }

  async function handleClick(event){
    const target=event.target.closest("button");
    if(!target) return;
    if(target.dataset.tab) return setTab(target.dataset.tab);
    if(target.dataset.profile) { await renderProfile(target.dataset.profile,false).catch(showError); return; }
    if(target.dataset.action==="refresh") return load().catch(showError);
    if(target.dataset.action==="edit-profile") return renderEditProfile();
    if(target.dataset.action==="back-profile") return renderProfile(activeProfile?.id||user.id,activeProfileOwn).catch(showError);
    if(target.dataset.action==="sign-in") { document.querySelector("#signInBtn")?.click(); return; }

    if(target.dataset.action==="signout") {
      const result=await client.auth.signOut();
      if(result.error) return showError(result.error);
      user=null; myProfile=null; isOwner=false; isModerator=false; page('<div class="hs-empty"><div>⚓</div><h2>You are signed out</h2><p>Sign in again whenever you are ready to return to the Harbor.</p><button class="hs-button" data-action="sign-in">Sign in</button></div>'); return;
    }
    if(target.dataset.removePost || target.dataset.removeComment){
      if(!isModerator) return showError(new Error("Moderator access is required."));
      const table=target.dataset.removePost?"harbor_posts":"harbor_comments";
      const id=target.dataset.removePost||target.dataset.removeComment;
      const {error}=await client.from(table).update({status:"rejected"}).eq("id",id);
      if(error) return showError(error);
      return renderModeration().catch(showError);
    }
    if(target.dataset.reviewReport){
      if(!isModerator) return showError(new Error("Moderator access is required."));
      const {error}=await client.from("harbor_reports").update({
        review_status:target.dataset.decision,reviewed_by:user.id,reviewed_at:new Date().toISOString()
      }).eq("id",target.dataset.reviewReport);
      if(error) return showError(error);
      return renderModeration().catch(showError);
    }
    if(target.dataset.ban){
      if(!isOwner) return showError(new Error("Owner access is required."));
      const reason=prompt("Why is this member being banned? Use a brief, factual reason (3–300 characters).");
      if(!reason) return;
      if(reason.trim().length<3 || reason.trim().length>300) return alert("The reason must be 3–300 characters.");
      const {error}=await client.from("harbor_bans").insert({user_id:target.dataset.ban,banned_by:user.id,reason:reason.trim()});
      if(error) return showError(error);
      return renderProfile(target.dataset.ban,false).catch(showError);
    }
    if(target.dataset.unban){
      if(!isOwner) return showError(new Error("Owner access is required."));
      if(!confirm("Remove this Harbor community ban?")) return;
      const {error}=await client.from("harbor_bans").delete().eq("user_id",target.dataset.unban);
      if(error) return showError(error);
      return renderProfile(target.dataset.unban,false).catch(showError);
    }
    if(target.dataset.react){
      const postId=target.dataset.react;
      const exists=target.classList.contains("reacted");
      const query=client.from("harbor_reactions").delete().eq("post_id",postId).eq("user_id",user.id);
      const result=exists?await query:await client.from("harbor_reactions").insert({post_id:postId,user_id:user.id});
      if(result.error) return showError(result.error);
      if(profileOnly && activeProfile) return renderProfile(activeProfile.id,activeProfileOwn).catch(showError);
      await renderFeed();return;
    }
    if(target.dataset.comments) return showComments(target.dataset.comments,profileOnly).catch(showError);
    if(target.dataset.follow){
      const id=target.dataset.follow;
      const result=target.dataset.following==="true"
        ? await client.from("harbor_follows").delete().eq("follower_id",user.id).eq("following_id",id)
        : await client.from("harbor_follows").insert({follower_id:user.id,following_id:id});
      if(result.error) return showError(result.error);
      return renderProfile(id,false).catch(showError);
    }
    if(target.dataset.friend){
      const {error}=await client.from("harbor_friend_requests").insert({requester_id:user.id,recipient_id:target.dataset.friend,status:"pending"});
      if(error) return showError(error);
      return renderProfile(target.dataset.friend,false).catch(showError);
    }
    if(target.dataset.accept||target.dataset.decline){
      const id=target.dataset.accept||target.dataset.decline;
      const {error}=await client.from("harbor_friend_requests").update({status:target.dataset.accept?"accepted":"declined",updated_at:new Date().toISOString()}).eq("id",id);
      if(error) return showError(error);
      return renderFriends().catch(showError);
    }
    if(target.dataset.report){
      const reason=prompt("Why are you reporting this? Choose spam, harassment, inappropriate, privacy, or other.");
      if(!reason) return;
      const allowed=["spam","harassment","inappropriate","privacy","other"];
      const normalized=reason.trim().toLowerCase();
      if(!allowed.includes(normalized)) return alert("Choose spam, harassment, inappropriate, privacy, or other.");
      const details=prompt("Optional note for the moderation team (300 characters max).")||"";
      const {error}=await client.from("harbor_reports").insert({
        reporter_id:user.id,
        target_type:target.dataset.reportType,
        target_id:target.dataset.report,
        reason:normalized,
        details:details.slice(0,300)
      });
      if(error){
        if(/duplicate key|unique constraint|already reported/i.test(error.message||"")) return alert("You have already reported this item.");
        return showError(error);
      }
      alert("Thanks. Your report has been sent to the moderation team.");
    }
  }

  async function renderEditProfile(){
    const p=myProfile;
    page('<button class="hs-back" data-tab="profile">← Back to player card</button><div class="hs-heading"><div><div class="hs-kicker">MAKE IT YOURS</div><h1>Customize your player card</h1><p>Give your profile its own look with a picture and a custom cover.</p></div></div><form class="hs-edit-form hs-edit-card" data-form="edit"><label>Username<input name="username" minlength="3" maxlength="20" required value="'+esc(p.username)+'"></label><label>Display name<input name="display_name" maxlength="24" required value="'+esc(p.display_name)+'"></label><label>Profile picture<input type="file" name="avatar_file" accept="image/png,image/jpeg,image/webp"><small>PNG, JPG, or WebP. We crop it square and optimize it before upload.</small>'+(p.avatar_url?'<img class="hs-edit-preview hs-avatar-preview" src="'+esc(p.avatar_url)+'" alt="Current profile picture"><span class="hs-remove-media"><input type="checkbox" name="remove_avatar"> Remove current picture</span>':'')+'</label><label>Backup player icon</label><div class="hs-avatar-picker">'+avatars.map(a=>'<label><input type="radio" name="avatar_emoji" value="'+a+'" '+(a===(p.avatar_emoji||"⭐")?"checked":"")+'><span>'+a+'</span></label>').join("")+'</div><label>Profile background<input type="file" name="cover_file" accept="image/png,image/jpeg,image/webp"><small>Choose a wide image for the banner behind your player card.</small>'+(p.cover_url?'<img class="hs-edit-preview hs-cover-preview" src="'+esc(p.cover_url)+'" alt="Current profile background"><span class="hs-remove-media"><input type="checkbox" name="remove_cover"> Remove current background</span>':'')+'</label><label>About me<textarea name="bio" maxlength="160">'+esc(p.bio||"")+'</textarea><small>160 characters max. Keep personal contact details private.</small></label><label>Profile accent<select name="profile_theme"><option value="sunshine">Sunshine</option><option value="ocean">Ocean</option><option value="coral">Coral</option><option value="berry">Berry</option></select></label><button class="hs-button" type="submit">Save player card ✦</button><p class="hs-feedback"></p><p class="hs-media-note">PNG/JPG/WebP only · up to 8 MB each before conversion · optimized to a maximum 4 MB WebP before upload. Images are public on your player card.</p></form>');
    const theme=$('select[name="profile_theme"]',root); if(theme) theme.value=p.profile_theme||"sunshine";
  }

  async function uploadProfileImage(file,kind){
    const allowed=["image/png","image/jpeg","image/webp"];
    if(!allowed.includes(file.type)) throw new Error("Choose a PNG, JPG, or WebP image.");
    if(file.size>8*1024*1024) throw new Error("Each original image must be 8 MB or smaller.");
    if(typeof createImageBitmap!=="function") throw new Error("This browser cannot prepare profile images. Please use an up-to-date browser.");
    const bitmap=await createImageBitmap(file);
    if(bitmap.width*bitmap.height>40000000 || bitmap.width>12000 || bitmap.height>12000){
      bitmap.close();
      throw new Error("That image is too large in pixel dimensions. Choose a smaller image.");
    }
    const width=kind==="avatar"?512:1600;
    const height=kind==="avatar"?512:500;
    const ratio=width/height;
    const sourceRatio=bitmap.width/bitmap.height;
    let sx=0,sy=0,sw=bitmap.width,sh=bitmap.height;
    if(sourceRatio>ratio){sw=bitmap.height*ratio;sx=(bitmap.width-sw)/2;}
    else{sh=bitmap.width/ratio;sy=(bitmap.height-sh)/2;}
    const canvas=document.createElement("canvas");
    canvas.width=width;canvas.height=height;
    const context=canvas.getContext("2d");
    if(!context){bitmap.close();throw new Error("Could not prepare that image.");}
    context.drawImage(bitmap,sx,sy,sw,sh,0,0,width,height);
    bitmap.close();
    let blob=null;
    for(const quality of [0.84,0.72,0.60,0.48]){
      blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/webp",quality));
      if(blob && blob.size<=4*1024*1024) break;
    }
    if(!blob) throw new Error("Could not convert that image. Try another one.");
    if(blob.size>4*1024*1024) throw new Error("That image could not be compressed below the 4 MB upload limit. Try another image.");
    const path=user.id+"/"+kind+"-"+Date.now()+"-"+Math.floor(Math.random()*100000)+".webp";
    const {error}=await client.storage.from("harbor-profile-media").upload(path,blob,{contentType:"image/webp",cacheControl:"3600",upsert:false});
    if(error){
      if(/bucket not found|does not exist/i.test(error.message||"")) throw new Error("Profile image storage is not set up yet. Run supabase/community-upgrade.sql in Supabase SQL Editor.");
      throw error;
    }
    return client.storage.from("harbor-profile-media").getPublicUrl(path).data.publicUrl;
  }

  async function removeOwnProfileImage(url){
    try{
      const marker="/storage/v1/object/public/harbor-profile-media/";
      const i=String(url||"").indexOf(marker);
      if(i<0) return;
      const path=decodeURIComponent(String(url).slice(i+marker.length));
      if(!path.startsWith(user.id+"/")) return;
      await client.storage.from("harbor-profile-media").remove([path]);
    }catch(error){console.warn("Old profile image cleanup failed:",error);}
  }
  const validTabs=["feed","friends","search","achievements","profile","moderation"];
  const requestedTab=window.location.hash.slice(1);
  if(validTabs.includes(requestedTab)) tab=requestedTab;
  window.addEventListener("harbor:open-profile",()=>setTab("profile"));
  window.addEventListener("hashchange",()=>{
    const requested=window.location.hash.slice(1);
    if(validTabs.includes(requested) && requested!==tab) setTab(requested);
  });
  window.MP7HarborSocial=Object.freeze({open:show,openProfile:()=>setTab("profile")});
  mount();
  show();
})();