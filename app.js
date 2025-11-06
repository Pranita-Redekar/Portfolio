// State
    const state = {projects:[]}
    const $ = id => document.getElementById(id)

    function renderPreview(){
      const name = $('name').value.trim() || 'Your Name'
      $('pname').textContent = name
      $('avatar').textContent = initials(name)
      $('prole').textContent = $('role').value || ''
      $('pbio').textContent = $('bio').value || ''
      // projects
      const grid = $('project-grid')
      grid.innerHTML = ''
      state.projects.slice(0,8).forEach(p=>{
        const card = document.createElement('div')
        card.className = 'project'
        const title = document.createElement('strong')
        title.textContent = p.title
        const desc = document.createElement('div')
        desc.className = 'small'
        desc.textContent = p.desc
        if(p.link){
          const a = document.createElement('a')
          a.href = p.link
          a.target = '_blank'
          a.rel='noopener noreferrer'
          a.textContent = ' View'
          a.className='small'
          desc.appendChild(a)
        }
        card.appendChild(title)
        card.appendChild(desc)
        grid.appendChild(card)
      })
      updateProjectsList()
    }

    function initials(name){
      return name.split(' ').map(s=>s[0]||'').slice(0,2).join('').toUpperCase()
    }

    function updateProjectsList(){
      const wrap = $('projects-list')
      wrap.innerHTML = ''
      state.projects.forEach((p, i)=>{
        const el = document.createElement('div')
        el.className = 'proj-item'
        el.innerHTML = <div style="flex:1"><strong>${escapeHtml(p.title)}</strong><div class='small'>${escapeHtml(p.desc)}</div></div><div style='display:flex;gap:6px'><button data-i='${i}' class='muted-btn del'>Delete</button></div>
        wrap.appendChild(el)
      })
      // attach delete handlers
      wrap.querySelectorAll('.del').forEach(btn=>btn.addEventListener('click', e=>{
        const i = +e.currentTarget.dataset.i
        state.projects.splice(i,1)
        renderPreview()
      }))
    }

    function escapeHtml(s){return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}

    // events
    $('update').addEventListener('click', renderPreview)
    $('add-project').addEventListener('click', ()=>{
      const t = $('proj-title').value.trim()
      const d = $('proj-desc').value.trim()
      const l = $('proj-link').value.trim()
      if(!t) return alert('Project needs a title')
      state.projects.unshift({title:t,desc:d,link:l})
      $('proj-title').value=''
      $('proj-desc').value=''
      $('proj-link').value=''
      renderPreview()
    })
    $('clear-projects').addEventListener('click', ()=>{if(confirm('Clear all projects?')){state.projects=[];renderPreview()}})

    $('accent').addEventListener('input', e=>{document.documentElement.style.setProperty('--accent', e.target.value)})
    $('theme-select').addEventListener('change', e=>{
      if(e.target.value==='light'){
        document.documentElement.style.setProperty('--bg','#f7fbff')
        document.documentElement.style.setProperty('--card','#ffffff')
        document.documentElement.style.setProperty('--muted','#475569')
        document.documentElement.style.setProperty('--glass','rgba(2,6,23,0.03)')
        document.documentElement.style.setProperty('--accent', document.querySelector('#accent').value || '#0ea5a4')
        document.body.style.color='#07203a'
      } else {
        document.documentElement.style.setProperty('--bg','#0f172a')
        document.documentElement.style.setProperty('--card','#0b1220')
        document.documentElement.style.setProperty('--muted','#94a3b8')
        document.documentElement.style.setProperty('--glass','rgba(255,255,255,0.03)')
        document.body.style.color='#e6eef8'
      }
    })

    // download as standalone HTML
    $('download').addEventListener('click', ()=>{
      const html = makeStandalone()
      const blob = new Blob([html], {type:'text/html'})
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = (document.getElementById('name').value || 'portfolio').toLowerCase().replace(/\s+/g,'-') + '.html'
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    })

    function makeStandalone(){
      // create a minimal standalone HTML using current state
      const name = escapeHtml($('name').value || 'Your Name')
      const role = escapeHtml($('role').value || '')
      const bio = escapeHtml($('bio').value || '')
      const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#0ea5a4'
      const theme = $('theme-select').value
      const projects = state.projects.map(p=>({title:escapeHtml(p.title),desc:escapeHtml(p.desc),link:escapeHtml(p.link)}))
      return <!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${name} — Portfolio</title><style>:root{--accent:${accent};--bg:${ theme==='light'? '#f7fbff' : '#0f172a'};--card:${ theme==='light'? '#fff' : '#0b1220'};--muted:${ theme==='light'? '#475569' : '#94a3b8'} }body{font-family:Inter,system-ui,Arial;margin:0;background:var(--bg);color:inherit;padding:28px} .wrap{max-width:900px;margin:0 auto} .hero{display:flex;gap:18px;align-items:center} .avatar{width:96px;height:96px;border-radius:14px;background:linear-gradient(135deg,var(--accent),#60a5fa);display:flex;align-items:center;justify-content:center;font-size:34px;color:#042023;font-weight:700} h1{margin:0} .role{color:var(--muted)} .card{background:var(--card);padding:12px;border-radius:12px;margin-top:18px} a{color:var(--accent)}</style></head><body><div class="wrap"><section class="hero"><div class="avatar">${initials(name)}</div><div><h1>${name}</h1><div class="role">${role}</div><p>${bio}</p></div></section><div class="card"><h3>Projects</h3>${projects.length? projects.map(p=><div style="margin-top:8px"><strong>${p.title}</strong><div style="color:var(--muted)">${p.desc} ${p.link? <div><a href="${p.link}">Visit</a></div>:''}</div></div>).join('') : '<div style="color:var(--muted)">No projects yet</div>'}</div></div></body>
      </html>}

// initial render
renderPreview()
