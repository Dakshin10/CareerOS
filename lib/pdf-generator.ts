import puppeteer from 'puppeteer';

interface ResumeData {
    personalInfo: any;
    education: any[];
    experience: any[];
    skills: string[];
    projects: any[];
}

// Latex-style PDF Generation
// Latex-style PDF Generation
export async function generateResumePDF(data: any): Promise<Buffer> {
    const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();

    // Data can come as { personalInfo: { name: ... } } OR flattened { name: ... }
    const info = data?.personalInfo || data || {};
    const name = info.name || "Candidate Name";
    const email = info.email || "";
    const phone = info.phone || "";
    const links = info.links || [];
    const skills = data.skills || info.skills || [];
    const experience = data.experience || info.experience || [];
    const projects = data.projects || info.projects || [];
    const education = data.education || info.education || [];

    const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
        <link href="https://fonts.googleapis.com/css2?family=Lato:wght@300;400;700&display=swap" rel="stylesheet">
        <style>
            body { 
                font-family: 'Lato', sans-serif; 
                margin: 0; 
                padding: 40px; 
                color: #333; 
                line-height: 1.5;
                font-size: 11pt;
            }
            .header { text-align: center; margin-bottom: 20px; }
            .name { font-size: 24pt; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px; }
            .contact { font-size: 10pt; color: #555; }
            
            h2 {
                font-size: 14pt;
                text-transform: uppercase;
                border-bottom: 1px solid #333;
                margin-top: 20px;
                margin-bottom: 10px;
                letter-spacing: 1px;
                font-weight: 700;
            }
            
            .section-item { margin-bottom: 12px; }
            .item-header { display: flex; justify-content: space-between; font-weight: 700; font-size: 11pt; }
            .item-sub { display: flex; justify-content: space-between; font-style: italic; font-size: 10pt; color: #444; margin-bottom: 4px; }
            
            ul { margin: 0; padding-left: 18px; }
            li { margin-bottom: 2px; font-size: 10.5pt; }
            
            .skills-list { display: flex; flex-wrap: wrap; gap: 8px; font-size: 10.5pt; }
        </style>
    </head>
    <body>
        <div class="header">
            <div class="name">${name}</div>
            <div class="contact">
                ${phone} | 
                <a href="mailto:${email}" style="color: inherit; text-decoration: none;">${email}</a> | 
                ${links.join(" | ")}
            </div>
        </div>

        <h2>Education</h2>
        ${education.map((edu: any) => `
            <div class="section-item">
                <div class="item-header">
                    <span>${edu.institution || "University"}</span>
                    <span>${edu.year || ""}</span>
                </div>
                <div class="item-sub">
                    <span>${edu.degree || "Degree"}</span>
                    <span>${edu.location || ""}</span>
                </div>
            </div>
        `).join('')}

        <h2>Experience</h2>
        ${experience.length > 0 ? experience.map((exp: any) => `
            <div class="section-item">
                <div class="item-header">
                    <span>${exp.company || "Company"}</span>
                    <span>${exp.startDate || ""} - ${exp.endDate || ""}</span>
                </div>
                <div class="item-sub">
                    <span>${exp.role || "Role"}</span>
                    <span>${exp.location || ""}</span>
                </div>
                <ul>
                    ${(exp.points || []).map((p: string) => `<li>${p}</li>`).join('')}
                </ul>
            </div>
        `).join('') : '<p style="font-style:italic; color:#777;">Fresher / No corporate experience yet.</p>'}

        <h2>Projects</h2>
        ${projects.map((proj: any) => `
            <div class="section-item">
                <div class="item-header">
                    <span>${proj.name || "Project"}</span>
                    <span></span>
                </div>
                <div class="item-sub">
                    <span>${proj.description || ""}</span>
                </div>
                <ul>
                     ${(proj.points || []).map((p: string) => `<li>${p}</li>`).join('')}
                </ul>
            </div>
        `).join('')}

        <h2>Technical Skills</h2>
        <div class="skills-list">
            <span><strong>Languages/Tools:</strong> ${skills.join(", ")}</span>
        </div>

    </body>
    </html>
    `;

    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    const pdf = await page.pdf({ format: 'A4', printBackground: true, margin: { top: '0.5in', right: '0.5in', bottom: '0.5in', left: '0.5in' } });

    await browser.close();
    return Buffer.from(pdf);
}
