(() => {
  const printButton = document.querySelector('.print-action');
  if (printButton && typeof window.print === 'function') {
    printButton.addEventListener('click', () => window.print());
    printButton.hidden = false;
  }

  const palettes=['lilac','rose','sage'];
  const paletteNames={'lilac':'Lilac & honey','rose':'Rose & ink','sage':'Sage & paper'};
  const applyPalette=palette=>{
    document.documentElement.dataset.palette=palette;
    document.querySelectorAll('.desk-scene').forEach(desk=>{desk.dataset.paper=palette;});
    document.querySelectorAll('.palette-label').forEach(label=>{label.textContent=paletteNames[palette];});
    try{localStorage.setItem('taiel-palette',palette);}catch{}
  };
  const chosen=document.documentElement.dataset.palette;
  applyPalette(palettes.includes(chosen)?chosen:'lilac');
  document.querySelectorAll('[data-site-palette]').forEach(button=>{
    button.hidden=false;
    button.addEventListener('click',()=>{
      const current=document.documentElement.dataset.palette;
      const next=palettes[(palettes.indexOf(current)+1)%palettes.length];
      applyPalette(next);
      document.querySelectorAll('.palette-status').forEach(status=>{status.textContent=paletteNames[next]+' colors selected.';});
    });
  });

  document.querySelectorAll('.bookshelf').forEach(shelf=>{
    const title=shelf.querySelector('.book-note h3');
    const description=shelf.querySelector('.book-note p');
    const link=shelf.querySelector('.book-note a');
    const status=shelf.querySelector('.book-status');
    shelf.querySelectorAll('[data-book]').forEach(button=>{
      button.disabled=false;
      button.addEventListener('click',()=>{
        shelf.querySelectorAll('[data-book]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
        title.textContent=button.dataset.book;
        description.textContent=button.dataset.description;
        link.href=button.dataset.url;
        link.setAttribute('aria-label','Publisher details for '+button.dataset.book);
        status.textContent='Showing '+button.dataset.book+'.';
      });
    });
  });

  // One tab behavior for the home notes and the methods notebook.
  document.querySelectorAll('[data-notebook]').forEach(widget => {
    const tabs=[...widget.querySelectorAll('[role="tab"]')];
    const panels=[...widget.querySelectorAll('[role="tabpanel"]')];
    if(!tabs.length)return;
    const activate=(tab,focus=false)=>{
      tabs.forEach(item=>{const active=item===tab;item.setAttribute('aria-selected',String(active));item.tabIndex=active?0:-1;});
      panels.forEach(panel=>{panel.hidden=panel.id!==tab.getAttribute('aria-controls');});
      widget.dataset.note=tab.dataset.page;
      if(focus)tab.focus();
    };
    widget.querySelector('[role="tablist"]').hidden=false;
    tabs.forEach((tab,index)=>{
      tab.addEventListener('click',()=>activate(tab));
      tab.addEventListener('keydown',event=>{
        let next=index;
        if(event.key==='ArrowRight')next=(index+1)%tabs.length;
        else if(event.key==='ArrowLeft')next=(index-1+tabs.length)%tabs.length;
        else if(event.key==='Home')next=0;
        else if(event.key==='End')next=tabs.length-1;
        else return;
        event.preventDefault();activate(tabs[next],true);
      });
    });
    activate(tabs.find(tab=>tab.getAttribute('aria-selected')==='true')||tabs[0]);
  });

  document.querySelectorAll('[data-category-toggle]').forEach(button=>{
    const widget=button.closest('.reporting-notebook');
    button.hidden=false;
    button.addEventListener('click',()=>{
      const combined=button.getAttribute('aria-pressed')!=='true';
      button.setAttribute('aria-pressed',String(combined));
      button.textContent=combined?'Keep them separate':'Combine the categories';
      widget.querySelector('.separate-categories').hidden=combined;
      widget.querySelector('.combined-categories').hidden=!combined;
      widget.querySelector('.classification-explanation').textContent=combined
        ? 'A combined count no longer shows how the two categories differ.'
        : 'Separate counts let us compare the two categories.';
    });
  });

  document.querySelectorAll('[data-copy-citation]').forEach(button=>{
    const area=button.closest('.citation-tools');
    const text=area.querySelector('.citation-text p');
    const feedback=area.querySelector('.citation-feedback');
    let timer;
    button.hidden=false;
    button.addEventListener('click',async()=>{
      clearTimeout(timer);
      try{
        await navigator.clipboard.writeText(text.textContent.trim());
        button.textContent='Copied';feedback.textContent='Citation copied.';
      }catch{
        area.querySelector('details').open=true;
        text.focus();
        const range=document.createRange();range.selectNodeContents(text);
        const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
        feedback.textContent='Select and copy the citation below.';
      }
      timer=setTimeout(()=>{button.textContent='Copy citation';},2400);
    });
  });

  document.querySelectorAll('.portrait-switch').forEach(controls=>{
    const figure=controls.closest('figure');
    const image=figure.querySelector('img');
    controls.hidden=false;
    controls.querySelectorAll('[data-portrait]').forEach(button=>{
      button.addEventListener('click',()=>{
        image.src=button.dataset.portrait;image.alt=button.dataset.alt;
        const caption=figure.querySelector('figcaption');
        caption.textContent=button.dataset.caption;caption.hidden=!button.dataset.caption;
        controls.querySelectorAll('button').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
      });
    });
  });

  const years=document.querySelector('.news-filters');
  if(years){
    years.hidden=false;
    const items=[...document.querySelectorAll('.news-item')];
    years.querySelectorAll('[data-news-year]').forEach(button=>{
      button.addEventListener('click',()=>{
        const year=button.dataset.newsYear;
        years.querySelectorAll('button').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
        items.forEach(item=>{item.hidden=year!=='all'&&!item.querySelector('time').dateTime.startsWith(year);});
        years.querySelector('.news-feedback').textContent=year==='all'?'Showing all updates.':'Showing '+year+' updates.';
      });
    });
  }

  const detail=document.querySelector('[data-cv-detail]');
  if(detail){
    const cv=document.querySelector('.cv-document');
    detail.hidden=false;
    detail.addEventListener('click',()=>{
      const visible=detail.getAttribute('aria-pressed')!=='true';
      detail.setAttribute('aria-pressed',String(visible));
      detail.textContent=visible?'Hide role details':'Show role details';
      cv.toggleAttribute('data-summary',!visible);
    });
  }

  document.querySelectorAll('.cat-pet').forEach(cat => {
    let timeout;
    cat.disabled = false;
    cat.addEventListener('click', () => {
      clearTimeout(timeout);
      cat.setAttribute('data-petted', '');
      const greeting = cat.closest('.footer-cats,.desk-cats')?.querySelector('.cat-greeting');
      if (greeting) greeting.textContent = 'Hello from ' + cat.dataset.cat + '.';
      timeout = setTimeout(() => cat.removeAttribute('data-petted'), 2400);
    });
  });

  const header = document.querySelector('.site-header');
  const button = header?.querySelector('.menu-toggle');
  const nav = header?.querySelector('#primary-nav');
  if (!button || !nav) return;

  const desktop = matchMedia('(min-width: 761px)');
  const isOpen = () => button.getAttribute('aria-expanded') === 'true';
  const setOpen = open => {
    button.setAttribute('aria-expanded', String(open));
    header.toggleAttribute('data-menu-open', open);
  };
  const closeFromNav = () => {
    if (!isOpen()) return;
    if (nav.contains(document.activeElement)) button.focus();
    setOpen(false);
  };
  header.dataset.navReady = 'true';
  button.hidden = false;

  button.addEventListener('click', () => setOpen(!isOpen()));
  header.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !isOpen()) return;
    event.preventDefault();
    button.focus();
    setOpen(false);
  });
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setOpen(false);
  });
  nav.addEventListener('click', event => {
    if (event.target.closest('a') && !desktop.matches) closeFromNav();
  });
  document.addEventListener('click', event => {
    if (!header.contains(event.target)) closeFromNav();
  });
  desktop.addEventListener('change', () => {
    if (!desktop.matches && nav.contains(document.activeElement)) button.focus();
    setOpen(false);
  });
})();


