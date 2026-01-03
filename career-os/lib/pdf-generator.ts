import puppeteer from 'puppeteer';

interface ResumeData {
    personalInfo: any;
    education: any[];
    experience: any[];
    skills: string[];
    projects: any[];
}

export async function generateResumePDF(data: ResumeData): Promise<Buffer> {
    const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    const page = await browser.newPage();

    // Create a clean, ATS-friendly HTML template
    const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 20px; }
        h1 { border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
        h2 { border-bottom: 1px solid #ccc; padding-bottom: 5px; margin-top: 20px; font-size: 18px; text-transform: uppercase; }
        .contact-info { margin-bottom: 20px; }
        .section-item { margin-bottom: 15px; }
        .section-header { font-weight: bold; }
        .date { float: right; color: #666; }
        ul { margin-top: 5px; padding-left: 20px; }
        .skills-list { display: flex; flex-wrap: wrap; gap: 10px; }
      </style>
    </head>
    <body>
      <h1>${data.personalInfo.name}</h1>
      <div class="contact-info">
        ${data.personalInfo.email} | ${data.personalInfo.phone || ''} | ${data.personalInfo.location || ''}
        <br>
        ${data.personalInfo.links ? data.personalInfo.links.join(' | ') : ''}
      </div>

      <h2>Summary</h2>
      <p>${data.personalInfo.summary || ''}</p>

      <h2>Skills</h2>
      <div>${data.skills.join(', ')}</div>

      <h2>Experience</h2>
      ${data.experience.map(exp => `
        <div class="section-item">
          <div class="section-header">
            ${exp.role} at ${exp.company}
            <span class="date">${exp.startDate} - ${exp.endDate}</span>
          </div>
          <ul>
            ${exp.points ? exp.points.map((p: string) => `<li>${p}</li>`).join('') : ''}
          </ul>
        </div>
      `).join('')}

      <h2>Projects</h2>
      ${data.projects.map(proj => `
        <div class="section-item">
          <div class="section-header">
            ${proj.name}
            ${proj.link ? `| <a href="${proj.link}">${proj.link}</a>` : ''}
          </div>
          <p>${proj.description}</p>
          <ul>
            ${proj.points ? proj.points.map((p: string) => `<li>${p}</li>`).join('') : ''}
          </ul>
        </div>
      `).join('')}

      <h2>Education</h2>
      ${data.education.map(edu => `
        <div class="section-item">
          <div class="section-header">
            ${edu.degree}
            <span class="date">${edu.year}</span>
          </div>
          <div>${edu.institution}</div>
        </div>
      `).join('')}
    </body>
    </html>
  `;

    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({ format: 'A4', margin: { top: '20mm', right: '20mm', bottom: '20mm', left: '20mm' } });

    await browser.close();
    return Buffer.from(pdfBuffer);
}
