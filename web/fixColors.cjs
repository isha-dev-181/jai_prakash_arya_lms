const fs = require('fs');
const path = require('path');

const walk = (dir) => fs.readdirSync(dir).reduce((res, file) => {
    const full = path.join(dir, file);
    return res.concat(fs.statSync(full).isDirectory() ? walk(full) : full);
}, []);

let filesChanged = 0;

walk(path.join(__dirname, 'src')).filter(f => f.endsWith('.jsx') || f.endsWith('.js')).forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let modified = content;
    
    const replacements = [
        { regex: /bg-amber-400([^"'{>`]*?)text-slate-950/g, rep: 'bg-amber-400$1text-white' },
        { regex: /text-slate-950([^"'{>`]*?)bg-amber-400/g, rep: 'text-white$1bg-amber-400' },
        { regex: /bg-accent([^"'{>`]*?)text-slate-950/g, rep: 'bg-accent$1text-white' },
        { regex: /text-slate-950([^"'{>`]*?)bg-accent/g, rep: 'text-white$1bg-accent' },
        { regex: /bg-amber-400([^"'{>`]*?)text-slate-900/g, rep: 'bg-amber-400$1text-white' },
        { regex: /text-slate-900([^"'{>`]*?)bg-amber-400/g, rep: 'text-white$1bg-amber-400' },
        { regex: /bg-accent([^"'{>`]*?)text-slate-900/g, rep: 'bg-accent$1text-white' },
        { regex: /text-slate-900([^"'{>`]*?)bg-accent/g, rep: 'text-white$1bg-accent' },
        // Also fix text-amber-900 in text if they exist (though redefining amber will make it blue)
    ];

    replacements.forEach(({regex, rep}) => {
        modified = modified.replace(regex, rep);
    });

    if (content !== modified) {
        fs.writeFileSync(file, modified, 'utf8');
        filesChanged++;
    }
});

console.log('Fixed text colors in ' + filesChanged + ' files.');
