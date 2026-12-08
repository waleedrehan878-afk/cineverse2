const demoVideo = {
  title: "Big Buck Bunny — sample",
  category: "Animation",
  description: "Open movie sample by the Blender Foundation. Check the film's licence and attribution terms before reusing or redistributing it.",
  url: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  poster: "p1"
};

let library = [
  demoVideo,
  {title:"Open movie: Sintel",category:"Animation",description:"A Blender Foundation open-movie project. Add an authorised direct video URL to play it here.",url:"",poster:"p2"},
  {title:"Your own short film",category:"Short film",description:"A slot for a film you made or have permission to stream.",url:"",poster:"p3"},
  {title:"Creative Commons pick",category:"Demo",description:"A slot for a work whose licence explicitly allows your intended use.",url:"",poster:"p4"}
];
let activeFilter = "All";
const cards = document.getElementById("cards");
const video = document.getElementById("videoPlayer");
const empty = document.getElementById("emptyPlayer");
const statusEl = document.getElementById("playerStatus");

function render() {
  const query = document.getElementById("search").value.toLowerCase().trim();
  const visible = library.map((item,index)=>({...item,index})).filter(item =>
    (activeFilter==="All" || item.category===activeFilter) &&
    (item.title.toLowerCase().includes(query) || item.category.toLowerCase().includes(query))
  );
  cards.innerHTML = "";
  if (!visible.length) {
    cards.innerHTML = '<p class="smallprint">No matching titles. Try another search.</p>';
    return;
  }
  visible.forEach(item => {
    const card = document.createElement("article");
    card.className = "movie-card";
    const poster = document.createElement("div");
    poster.className = "poster " + item.poster;
    poster.textContent = item.title.split(/[ —:]/)[0].slice(0,16).toUpperCase();
    const info = document.createElement("div");
    info.className = "card-info";
    const h = document.createElement("h3"); h.textContent = item.title;
    const p = document.createElement("p"); p.textContent = item.category;
    const desc = document.createElement("p"); desc.textContent = item.description;
    desc.style.marginTop = "7px";
    const link = document.createElement("span"); link.className = "play-link";
    link.textContent = item.url ? "▶ Play now" : "＋ Add a playable video URL";
    info.append(h,p,desc,link); card.append(poster,info);
    card.addEventListener("click",()=>playItem(item.index));
    cards.append(card);
  });
}
function playItem(index) {
  const item = library[index];
  document.getElementById("nowTitle").textContent = item.title;
  if (!item.url) {
    statusEl.textContent = "VIDEO URL NEEDED";
    document.getElementById("videoNote").textContent = "This is a catalogue placeholder. Add a direct video URL that you are legally allowed to stream.";
    video.pause(); video.classList.remove("visible"); empty.style.display = "grid";
    document.getElementById("player").scrollIntoView({behavior:"smooth"});
    return;
  }
  video.src = item.url;
  video.classList.add("visible"); empty.style.display = "none";
  statusEl.textContent = "LOADING";
  document.getElementById("videoNote").textContent = item.description;
  video.load();
  video.play().then(()=>statusEl.textContent="PLAYING").catch(()=>statusEl.textContent="READY — PRESS PLAY");
  document.getElementById("player").scrollIntoView({behavior:"smooth"});
}
video.addEventListener("error",()=>{statusEl.textContent="VIDEO UNAVAILABLE";document.getElementById("videoNote").textContent="The video link may be blocked, unavailable, or not a direct playable file. Try a valid MP4/WebM URL.";});
document.getElementById("search").addEventListener("input",render);
document.getElementById("filters").addEventListener("click",e=>{
  const btn=e.target.closest("button[data-filter]"); if(!btn)return;
  activeFilter=btn.dataset.filter;
  document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b===btn));
  render();
});
document.getElementById("addForm").addEventListener("submit",e=>{
  e.preventDefault();
  const title=document.getElementById("videoName").value.trim();
  const url=document.getElementById("videoUrl").value.trim();
  const category=document.getElementById("videoGenre").value;
  if(!/^https?:\/\//i.test(url)){document.getElementById("formMessage").textContent="Enter a valid http or https video URL.";return;}
  library.push({title,category,description:"Added by you. Make sure you have permission to stream this video.",url,poster:["p1","p2","p3","p4"][library.length%4]});
  document.getElementById("formMessage").textContent="Added to this browser session.";
  e.target.reset(); activeFilter="All";
  document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b.dataset.filter==="All"));
  render();
});
render();
