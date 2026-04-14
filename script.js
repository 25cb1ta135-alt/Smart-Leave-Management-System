
/* ════════════════════════════════════════
   DATA
════════════════════════════════════════ */
const USERS = {
  student1: { password:'pass123', role:'student', name:'Arjun Sharma',   id:'CS2021001', dept:'Computer Science' },
  student2: { password:'pass123', role:'student', name:'Priya Verma',    id:'CS2021002', dept:'Computer Science' },
  faculty1: { password:'fac123',  role:'faculty', name:'Dr. Meera Joshi', dept:'Computer Science' },
  hod1:     { password:'hod123',  role:'hod',     name:'Prof. R.K. Singh',dept:'Computer Science' },
};

let leaves = [
  { id:1, studentId:'CS2021001', studentName:'Arjun Sharma', type:'Medical Leave',    from:'2026-03-10', to:'2026-03-12', days:3, reason:'Fever and doctor visit',              status:'approved',         facultyComment:'Get well soon.', hodComment:'Approved.', submittedAt:'2026-03-08' },
  { id:2, studentId:'CS2021002', studentName:'Priya Verma',  type:'Family Emergency', from:'2026-03-20', to:'2026-03-21', days:2, reason:"Sister's wedding function",            status:'pending',          facultyComment:'', hodComment:'', submittedAt:'2026-03-18' },
  { id:3, studentId:'CS2021001', studentName:'Arjun Sharma', type:'Academic Activity',from:'2026-03-25', to:'2026-03-25', days:1, reason:'Inter-college tech fest participation',status:'faculty_approved', facultyComment:'Verified with coordinator.', hodComment:'', submittedAt:'2026-03-22' },
];

let currentUser = null;
let currentRole = 'student';
let activeTab   = '';

/* ════════════════════════════════════════
   LOGIN
════════════════════════════════════════ */
function setRole(role, btn) {
  currentRole = role;
  document.querySelectorAll('.role-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function fillDemo(user, pass, role) {
  document.getElementById('login-user').value = user;
  document.getElementById('login-pass').value = pass;
  document.querySelectorAll('.role-tab').forEach((b,i) => {
    b.classList.remove('active');
    if (['student','faculty','hod'][i] === role) b.classList.add('active');
  });
  currentRole = role;
}

function doLogin() {
  const uname = document.getElementById('login-user').value.trim();
  const upass = document.getElementById('login-pass').value;
  const err   = document.getElementById('login-error');
  const u     = USERS[uname];

  if (u && u.password === upass && u.role === currentRole) {
    err.style.display = 'none';
    currentUser = { username: uname, ...u };
    bootApp();
  } else {
    err.textContent = '⚠️ Invalid credentials or role mismatch. Try the demo buttons!';
    err.style.display = 'block';
  }
}

/* ════════════════════════════════════════
   BOOT APP
════════════════════════════════════════ */
function bootApp() {
  document.getElementById('login-screen').style.display = 'none';
  const shell = document.getElementById('app-shell');
  shell.classList.add('visible');

  // User card
  const r = currentUser.role;
  document.getElementById('user-card').className   = `user-card ${r}`;
  document.getElementById('user-avatar').className = `user-avatar ${r}`;
  document.getElementById('user-avatar').textContent = r === 'student' ? '🎓' : r === 'faculty' ? '👩‍🏫' : '🏛️';
  document.getElementById('user-name').textContent  = currentUser.name;
  document.getElementById('user-id').textContent    = r === 'student' ? currentUser.id : r.toUpperCase();
  document.getElementById('user-badge').className   = `user-badge ${r}`;
  document.getElementById('user-badge').textContent = r === 'hod' ? 'HOD' : r.charAt(0).toUpperCase() + r.slice(1);

  // Nav
  const nav = document.getElementById('sidebar-nav');
  const tabs = r === 'student'
    ? [['dashboard','🏠','Dashboard'],['apply','📝','Apply Leave'],['tracker','📍','Track Status']]
    : r === 'faculty'
    ? [['review','📋','Review Panel']]
    : [['hod','🏛️','HOD Panel']];

  nav.innerHTML = tabs.map(([id, icon, label]) =>
    `<button class="nav-item" id="nav-${id}" onclick="switchTab('${id}')">`+
    `<span class="nav-icon">${icon}</span>${label}</button>`
  ).join('');

  switchTab(tabs[0][0]);
}

function switchTab(tab) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active', 'student','faculty','hod'));
  activeTab = tab;

  const page = document.getElementById('page-'+tab);
  if (page) page.classList.add('active');
  const navBtn = document.getElementById('nav-'+tab);
  if (navBtn) navBtn.classList.add('active', currentUser.role);

  renderPage(tab);
}

function logout() {
  currentUser = null;
  document.getElementById('app-shell').classList.remove('visible');
  document.getElementById('login-screen').style.display = 'flex';
  document.getElementById('login-user').value = '';
  document.getElementById('login-pass').value = '';
  document.getElementById('login-error').style.display = 'none';
}

/* ════════════════════════════════════════
   RENDER
════════════════════════════════════════ */
function renderPage(tab) {
  if (tab === 'dashboard') renderStudentDash();
  if (tab === 'apply')     { /* static form, just reset flash */ hideFlash(); }
  if (tab === 'tracker')   renderTracker();
  if (tab === 'review')    renderFaculty();
  if (tab === 'hod')       renderHOD();
}

/* ── STATUS BADGE ── */
function badge(status) {
  const map = {
    pending:          'Pending',
    faculty_approved: 'Faculty Approved',
    approved:         'Approved',
    rejected:         'Rejected',
  };
  return `<span class="badge badge-${status}">${map[status]||status}</span>`;
}

/* ── STUDENT DASHBOARD ── */
function renderStudentDash() {
  const mine = leaves.filter(l => l.studentId === currentUser.id);
  document.getElementById('dash-greeting').textContent = `Welcome back, ${currentUser.name.split(' ')[0]}! 👋`;

  const stats = [
    ['📝', mine.length,                                       'Total Applied',  '#2563eb'],
    ['✅', mine.filter(l=>l.status==='approved').length,      'Approved',       '#059669'],
    ['⏳', mine.filter(l=>l.status==='pending'||l.status==='faculty_approved').length, 'Pending', '#d97706'],
    ['❌', mine.filter(l=>l.status==='rejected').length,      'Rejected',       '#dc2626'],
  ];
  document.getElementById('student-stats').innerHTML = stats.map(([icon,val,label,color]) =>
    `<div class="stat-card"><div class="stat-icon">${icon}</div>`+
    `<div class="stat-val" style="color:${color}">${val}</div>`+
    `<div class="stat-label">${label}</div></div>`
  ).join('');

  const el = document.getElementById('student-leave-table');
  if (!mine.length) { el.innerHTML = `<div class="empty-state"><div class="es-icon">📭</div><p>No applications submitted yet.</p></div>`; return; }

  el.innerHTML = `<table><thead><tr>
    <th>Type</th><th>From</th><th>To</th><th>Days</th><th>Status</th><th>Faculty Remark</th><th>Submitted</th>
  </tr></thead><tbody>` +
  mine.map(l => `<tr>
    <td><strong>${l.type}</strong></td>
    <td>${l.from}</td><td>${l.to}</td>
    <td style="text-align:center"><span style="background:#dbeafe;color:#1d4ed8;font-weight:700;border-radius:6px;padding:2px 9px">${l.days}</span></td>
    <td>${badge(l.status)}</td>
    <td style="color:#6b7280;font-size:13px">${l.facultyComment || '—'}</td>
    <td style="color:#9ca3af">${l.submittedAt}</td>
  </tr>`).join('') + `</tbody></table>`;
}

/* ── APPLY LEAVE ── */
function calcDays() {
  const f = document.getElementById('a-from').value;
  const t = document.getElementById('a-to').value;
  const pill = document.getElementById('duration-pill');
  if (f && t && t >= f) {
    const d = Math.round((new Date(t) - new Date(f)) / 86400000) + 1;
    pill.textContent = `📅 Duration: ${d} day${d>1?'s':''}`;
    pill.style.display = 'block';
  } else {
    pill.style.display = 'none';
  }
}

function submitLeave() {
  const type   = document.getElementById('a-type').value;
  const from   = document.getElementById('a-from').value;
  const to     = document.getElementById('a-to').value;
  const reason = document.getElementById('a-reason').value.trim();
  const flash  = document.getElementById('apply-flash');

  if (!type || !from || !to || !reason) {
    showFlash('error', '⚠️ Please fill in all fields before submitting.'); return;
  }
  if (to < from) {
    showFlash('error', '⚠️ End date cannot be before start date.'); return;
  }
  const days = Math.round((new Date(to) - new Date(from)) / 86400000) + 1;
  leaves.push({
    id: Date.now(),
    studentId:   currentUser.id,
    studentName: currentUser.name,
    type, from, to, days, reason,
    status: 'pending',
    facultyComment: '', hodComment: '',
    submittedAt: new Date().toISOString().slice(0,10),
  });
  showFlash('success', '✅ Leave application submitted successfully! You can track it in Status Tracker.');
  document.getElementById('a-type').value   = '';
  document.getElementById('a-from').value   = '';
  document.getElementById('a-to').value     = '';
  document.getElementById('a-reason').value = '';
  document.getElementById('duration-pill').style.display = 'none';
}

function showFlash(type, msg) {
  const el = document.getElementById('apply-flash');
  el.className = `flash ${type} visible`;
  el.textContent = msg;
  setTimeout(() => el.classList.remove('visible'), 5000);
}
function hideFlash() {
  const el = document.getElementById('apply-flash');
  if (el) el.classList.remove('visible');
}

/* ── TRACKER ── */
function renderTracker() {
  const mine = leaves.filter(l => l.studentId === currentUser.id);
  const el   = document.getElementById('tracker-container');
  if (!mine.length) {
    el.innerHTML = `<div class="card"><div class="empty-state"><div class="es-icon">📭</div><p>No applications to track yet.</p></div></div>`;
    return;
  }

  const stepNames  = ['Submitted','Faculty Review','HOD Review','Final Decision'];
  const stepStates = (l) => {
    if (l.status === 'pending')          return [2,1,0,0];
    if (l.status === 'faculty_approved') return [2,2,1,0];
    if (l.status === 'approved')         return [2,2,2,2];
    if (l.status === 'rejected')         return [2,2,2,3]; // 3 = rejected
    return [2,0,0,0];
  };

  el.innerHTML = mine.map(l => {
    const ss = stepStates(l);
    const dots = stepNames.map((name, i) => {
      const s = ss[i]; // 0=waiting, 1=active, 2=done, 3=rejected
      const cls = s===3?'reject':s===2?'done':s===1?'active':'waiting';
      const icon = s===2?'✓':s===3?'✕':(i+1);
      return `<div class="step-dot ${cls}">${icon}</div>`;
    }).join('');

    const lines = [0,1,2].map(i => {
      const cls = ss[i] === 2 ? 'done' : 'waiting';
      return `<div class="step-line ${cls}"></div>`;
    });

    // interleave dots and lines
    let dotsArr = stepNames.map((name, i) => {
      const s = ss[i];
      const cls = s===3?'reject':s===2?'done':s===1?'active':'waiting';
      const icon = s===2?'✓':s===3?'✕':(i+1);
      return { dot: `<div class="step-dot ${cls}">${icon}</div>`, name,
               sub: s===2?'Done':s===3?'Rejected':s===1?'In Progress':'Waiting', s };
    });

    let stepsHtml = `<div class="progress-steps">`;
    dotsArr.forEach((d,i) => {
      stepsHtml += `<div style="display:flex;align-items:center;${i<dotsArr.length-1?'flex:1':''}">`;
      stepsHtml += `<div style="display:flex;flex-direction:column;align-items:center;gap:6px">${d.dot}</div>`;
      if (i < dotsArr.length-1) {
        const lc = dotsArr[i].s === 2 ? 'done' : 'waiting';
        stepsHtml += `<div class="step-line ${lc}"></div>`;
      }
      stepsHtml += `</div>`;
    });
    stepsHtml += `</div>`;

    let labelsHtml = `<div style="display:flex;margin-bottom:12px">`;
    dotsArr.forEach((d,i) => {
      labelsHtml += `<div style="flex:${i<dotsArr.length-1?'1':'0'};text-align:${i===0?'left':i===dotsArr.length-1?'right':'center'}">`;
      labelsHtml += `<div style="font-size:11px;font-weight:700;color:#111827">${d.name}</div>`;
      labelsHtml += `<div style="font-size:10px;color:#9ca3af">${d.sub}</div>`;
      labelsHtml += `</div>`;
    });
    labelsHtml += `</div>`;

    const comments = (l.facultyComment || l.hodComment) ? `
      <div class="tc-comments">
        ${l.facultyComment ? `<div class="tc-comment"><strong>👩‍🏫 Faculty:</strong> ${l.facultyComment}</div>` : ''}
        ${l.hodComment     ? `<div class="tc-comment"><strong>🏛️ HOD:</strong> ${l.hodComment}</div>` : ''}
      </div>` : '';

    return `<div class="tracker-card">
      <div class="tc-header">
        <div>
          <div class="tc-title">${l.type}</div>
          <div class="tc-dates">${l.from} → ${l.to} &nbsp;·&nbsp; ${l.days} day${l.days>1?'s':''}</div>
        </div>
        ${badge(l.status)}
      </div>
      ${stepsHtml}
      ${labelsHtml}
      ${comments}
    </div>`;
  }).join('');
}

/* ── FACULTY ── */
function renderFaculty() {
  const pending  = leaves.filter(l => l.status === 'pending');
  const reviewed = leaves.filter(l => l.status !== 'pending');

  document.getElementById('faculty-stats').innerHTML = [
    ['⏳', pending.length,                                         'Awaiting Review',   '#d97706'],
    ['📨', leaves.filter(l=>l.status==='faculty_approved').length, 'Forwarded to HOD',  '#2563eb'],
    ['❌', leaves.filter(l=>l.status==='rejected').length,         'Rejected',          '#dc2626'],
  ].map(([icon,val,label,color]) =>
    `<div class="stat-card"><div class="stat-icon">${icon}</div>`+
    `<div class="stat-val" style="color:${color}">${val}</div>`+
    `<div class="stat-label">${label}</div></div>`
  ).join('');

  const pEl = document.getElementById('faculty-pending');
  pEl.innerHTML = pending.length ? pending.map(l => reviewCard(l, 'faculty')).join('') :
    `<div class="empty-state"><div class="es-icon">🎉</div><p>No pending applications right now!</p></div>`;

  const rEl = document.getElementById('faculty-reviewed');
  rEl.innerHTML = reviewed.length ? `<table><thead><tr>
    <th>Student</th><th>Type</th><th>Duration</th><th>Status</th><th>Comment</th>
  </tr></thead><tbody>` +
  reviewed.map(l=>`<tr>
    <td><strong>${l.studentName}</strong><br><span style="color:#9ca3af;font-size:12px">${l.studentId}</span></td>
    <td>${l.type}</td>
    <td>${l.from} · ${l.days}d</td>
    <td>${badge(l.status)}</td>
    <td style="color:#6b7280;font-size:13px">${l.facultyComment||'—'}</td>
  </tr>`).join('') + `</tbody></table>` :
    `<div class="empty-state"><div class="es-icon">📂</div><p>Nothing reviewed yet.</p></div>`;
}

/* ── HOD ── */
function renderHOD() {
  const toReview = leaves.filter(l => l.status === 'faculty_approved');
  const all      = [...leaves].sort((a,b) => b.id - a.id);

  document.getElementById('hod-stats').innerHTML = [
    ['📊', all.length,                                         'Total Requests',    '#6366f1'],
    ['⏳', toReview.length,                                    'Awaiting Final',    '#d97706'],
    ['✅', all.filter(l=>l.status==='approved').length,        'Approved',          '#059669'],
    ['❌', all.filter(l=>l.status==='rejected').length,        'Rejected',          '#dc2626'],
  ].map(([icon,val,label,color]) =>
    `<div class="stat-card"><div class="stat-icon">${icon}</div>`+
    `<div class="stat-val" style="color:${color}">${val}</div>`+
    `<div class="stat-label">${label}</div></div>`
  ).join('');

  const pEl = document.getElementById('hod-pending');
  pEl.innerHTML = toReview.length ? toReview.map(l => reviewCard(l, 'hod')).join('') :
    `<div class="empty-state"><div class="es-icon">✅</div><p>All applications have been processed!</p></div>`;

  document.getElementById('hod-all-table').innerHTML = `<table><thead><tr>
    <th>Student</th><th>ID</th><th>Type</th><th>Dates</th><th>Days</th><th>Faculty Note</th><th>Status</th>
  </tr></thead><tbody>` +
  all.map(l=>`<tr>
    <td><strong>${l.studentName}</strong></td>
    <td style="color:#9ca3af">${l.studentId}</td>
    <td>${l.type}</td>
    <td>${l.from}</td>
    <td style="text-align:center"><span style="background:#ede9fe;color:#7c3aed;font-weight:700;border-radius:6px;padding:2px 8px">${l.days}</span></td>
    <td style="color:#6b7280;font-size:12px">${l.facultyComment||'—'}</td>
    <td>${badge(l.status)}</td>
  </tr>`).join('') + `</tbody></table>`;
}

/* ── REVIEW CARD ── */
function reviewCard(l, role) {
  const fwdLabel  = role === 'faculty' ? '✅ Forward to HOD' : '✅ Approve';
  return `<div class="review-card" id="rc-${l.id}">
    <div class="rc-header">
      <div>
        <div class="rc-name">${l.studentName} <span class="rc-id">(${l.studentId})</span></div>
        <div class="rc-meta">${l.type} &nbsp;·&nbsp; ${l.from} → ${l.to} &nbsp;·&nbsp; <strong>${l.days} day${l.days>1?'s':''}</strong> &nbsp;·&nbsp; Submitted: ${l.submittedAt}</div>
      </div>
      ${badge(l.status)}
    </div>
    <div class="rc-reason">📝 ${l.reason}</div>
    ${l.facultyComment ? `<div style="font-size:13px;color:#6b7280;margin-bottom:10px">👩‍🏫 Faculty note: <em>${l.facultyComment}</em></div>` : ''}
    <div class="rc-actions">
      <input class="rc-comment" id="cmt-${l.id}" placeholder="Add a remark (optional)..." />
      <button class="btn-approve" onclick="doAction(${l.id},'approve','${role}')">${fwdLabel}</button>
      <button class="btn-reject"  onclick="doAction(${l.id},'reject','${role}')">❌ Reject</button>
    </div>
  </div>`;
}

function doAction(id, action, role) {
  const cmt = document.getElementById(`cmt-${id}`)?.value || '';
  leaves = leaves.map(l => {
    if (l.id !== id) return l;
    if (role === 'faculty') {
      return { ...l, status: action === 'approve' ? 'faculty_approved' : 'rejected', facultyComment: cmt };
    } else {
      return { ...l, status: action === 'approve' ? 'approved' : 'rejected', hodComment: cmt };
    }
  });
  renderPage(activeTab);
}
