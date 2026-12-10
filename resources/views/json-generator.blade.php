<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8" />
  <title>Resume JSON Generator</title>
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link href="https://fonts.googleapis.com/css?family=Montserrat|Open+Sans|Raleway&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="https://maxcdn.bootstrapcdn.com/bootstrap/3.3.5/css/bootstrap.min.css" />
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css" />
  <link rel="stylesheet" href="{{ asset('css/animate.css') }}" />
  <link rel="stylesheet" href="{{ asset('css/style.css') }}" />
  <style>
    body {
      font-family: "Open Sans", sans-serif;
      color: #333;
    }

    .colorlib-narrow-content {
      padding: 0 2.5em;
    }

    .generator-section {
      margin-top: 40px;
    }

    fieldset {
      background: white;
      border-radius: 8px;
      padding: 20px;
      margin-bottom: 20px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      border: none;
    }

    .legend {
      color: #2c98f0;
      font-weight: 600;
      font-size: 18px;
      margin-bottom: 15px;
    }

    .btn {
      padding: 8px 16px;
      border-radius: 4px;
      transition: all 0.3s ease;
    }

    .btn-primary {
      background: #2c98f0;
      border-color: #2c98f0;
    }

    .btn-success {
      background: #f9bf3f;
      border-color: #f9bf3f;
      color: #333;
    }

    .section {
      border: 1px solid #eee;
      border-radius: 4px;
      padding: 15px;
      margin: 10px 0;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    #output {
      background: white;
      border-radius: 8px;
      padding: 20px;
      margin-top: 20px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .home-link-wrapper {
      position: fixed;
      top: 20px;
      left: 20px;
      z-index: 1000;
    }

    .home-link {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 20px;
      background: rgba(0, 0, 0, 0.7);
      color: #fff;
      border-radius: 30px;
      text-decoration: none;
      transition: all 0.3s ease;
    }

    .home-link:hover {
      background: #f9bf3f;
      color: #333;
    }

    input,
    select,
    textarea {
      width: 100%;
    }
  </style>
      <script type="module" src="{{ asset('index.js') }}"></script>
      <script type="module" src="{{ asset('js/main.js') }}"></script>
</head>

<body class="generator-page">
  <div class="home-link-wrapper">
    <a href="{{ route('home') }}" class="home-link">
      <i class="fa-solid fa-arrow-left"></i> Home
    </a>
  </div>

  <div class="colorlib-narrow-content generator-section">
    <div class="row row-bottom-padded-sm animate-box" data-animate-effect="fadeInLeft">
      <div class="about-desc text-center">
        <h1>Resume JSON <span class="section-accent">Generator</span></h1>
        <p>Generate structured JSON data for your portfolio website</p>
      </div>
    </div>

    <form id="resumeForm" inert>
      <!-- Bio -->
      <fieldset>
        <div class="legend">Bio</div>
        <div id="bioFields">
          <textarea name="bio"></textarea>
        </div>
        <button type="button" class="btn btn-default" onclick="addField('bioFields', 'textarea')">
          <i class="fa fa-plus"></i> Add Bio Line
        </button>
      </fieldset>

      <!-- Skills -->
      <fieldset>
        <div class="legend">Skills</div>
        <select id="skillsSelect" multiple size="20"></select>
        <input type="text" id="newSkill" placeholder="Add new skill..." />
        <button type="button" class="btn btn-primary" onclick="addNewSkill()">
          <i class="fa fa-plus"></i> Add Skill
        </button>
      </fieldset>

      <!-- Experience -->
      <fieldset>
        <div class="legend">Experience</div>
        <div id="experienceFields"></div>
        <button type="button" class="btn btn-default" onclick="addExperience()">
          <i class="fa fa-plus"></i> Add Experience
        </button>
      </fieldset>

      <!-- Education -->
      <fieldset>
        <div class="legend">Education</div>
        <div id="educationFields"></div>
        <button type="button" class="btn btn-default" onclick="addEducation()">
          <i class="fa fa-plus"></i> Add Education
        </button>
      </fieldset>

      <!-- Contact Links -->
      <fieldset>
        <div class="legend">Contact Links</div>
        <div id="contactFields"></div>
        <button type="button" class="btn btn-default" onclick="addContact()">
          <i class="fa fa-plus"></i> Add Contact Link
        </button>
      </fieldset>

      <!-- Footer -->
      <fieldset>
        <div class="legend">Footer</div>
        <div id="footerFields"></div>
        <button type="button" class="btn btn-default" onclick="addFooter()">
          <i class="fa fa-plus"></i> Add Footer Section
        </button>
      </fieldset>

      <br />
      <button type="submit" class="btn btn-success">
        <i class="fa fa-code"></i> Generate JSON
      </button>
      <button type="button" class="btn btn-info" onclick="copyJSON()">
        <i class="fa fa-copy"></i> Copy to Clipboard
      </button>
    </form>

    <pre id="output"></pre>

    <script>
      const skillsList = [];
      const form = document.getElementById("resumeForm");
      const skillsSelect = document.getElementById("skillsSelect");
      const defaultDetails = new WeakMap();

      function populateSkills() {
        skillsSelect.innerHTML = "";
        skillsList.forEach((skill) => {
          const opt = document.createElement("option");
          opt.value = skill;
          opt.textContent = skill;
          skillsSelect.appendChild(opt);
        });
      }

      function addNewSkill() {
        const newSkill = document.getElementById("newSkill").value.trim();
        if (newSkill && !skillsList.includes(newSkill)) {
          skillsList.push(newSkill);
          populateSkills();
          document.getElementById("newSkill").value = "";
        }
      }

      function addField(containerId, type) {
        const container = document.getElementById(containerId);
        const el = document.createElement(type);
        if (type === "textarea") el.name = containerId;
        if (type === "input") el.type = "text";
        el.name = containerId;
        container.appendChild(el);
      }

      function populateTags(select, tags) {
        const selected = new Set(tags);
        for (const tag of new Set([...tags, ...skillsList])) {
          select.add(new Option(tag, tag, false, selected.has(tag)));
        }
      }

      function addExperience(tags = []) {
        const container = document.getElementById("experienceFields");
        const div = document.createElement("div");
        div.className = "section";
        div.innerHTML = `
    <input type="text" placeholder="Title" name="exp_title">
    <input type="text" placeholder="Duration" name="exp_duration">
    <input type="text" placeholder="Subtitle" name="exp_subtitle">
    <textarea placeholder="Details (comma separated)" name="exp_details"></textarea>
    <select name="exp_tags" multiple size="5"></select>
    <input type="text" placeholder="Icon" name="exp_icon">
  `;
        populateTags(div.querySelector("[name=exp_tags]"), tags);
        container.appendChild(div);
        return div;
      }

      function addEducation(tags = []) {
        const container = document.getElementById("educationFields");
        const div = document.createElement("div");
        div.className = "section";
        div.innerHTML = `
    <input type="text" placeholder="Title" name="edu_title">
    <input type="text" placeholder="Duration" name="edu_duration">
    <input type="text" placeholder="Subtitle" name="edu_subtitle">
    <textarea placeholder="Details (comma separated)" name="edu_details"></textarea>
    <select name="edu_tags" multiple size="5"></select>
    <input type="text" placeholder="Icon" name="edu_icon">
  `;
        populateTags(div.querySelector("[name=edu_tags]"), tags);
        container.appendChild(div);
        return div;
      }

      function addContact() {
        const container = document.getElementById("contactFields");
        const div = document.createElement("div");
        div.className = "section";
        div.innerHTML = `
    <input type="text" placeholder="Label" name="contact_label">
    <input type="text" placeholder="Link" name="contact_link">
    <input type="text" placeholder="Icon" name="contact_icon">
  `;
        container.appendChild(div);
      }

      function addFooter() {
        const container = document.getElementById("footerFields");
        const div = document.createElement("div");
        div.className = "section";
        div.innerHTML = `
    <input type="text" placeholder="Label" name="footer_label">
    <textarea placeholder="Footer items (text|link, one per line)" name="footer_data"></textarea>
  `;
        container.appendChild(div);
      }

      function readDetails(field) {
        // Keep commas inside the original entries when the prefill is unedited.
        const details = defaultDetails.get(field);
        if (details && field.value === details.join(", ")) return details;
        return field.value.split(",").map((detail) => detail.trim()).filter(Boolean);
      }

      form.addEventListener("submit", function (e) {
          e.preventDefault();

          const bioArr = Array.from(
            document.querySelectorAll("#bioFields textarea")
          )
            .map((el) => el.value)
            .filter(Boolean);
          const skillsArr = Array.from(
            document.querySelectorAll("#skillsSelect option:checked")
          ).map((el) => el.value);

          const experienceArr = Array.from(
            document.querySelectorAll("#experienceFields .section")
          ).map((sec) => ({
            title: sec.querySelector("[name=exp_title]").value,
            duration: sec.querySelector("[name=exp_duration]").value,
            subtitle: sec.querySelector("[name=exp_subtitle]").value,
            details: readDetails(sec.querySelector("[name=exp_details]")),
            tags: Array.from(
              sec.querySelector("[name=exp_tags]").selectedOptions
            ).map((opt) => opt.value),
            icon: sec.querySelector("[name=exp_icon]").value,
          }));

          const educationArr = Array.from(
            document.querySelectorAll("#educationFields .section")
          ).map((sec) => ({
            title: sec.querySelector("[name=edu_title]").value,
            duration: sec.querySelector("[name=edu_duration]").value,
            subtitle: sec.querySelector("[name=edu_subtitle]").value,
            details: readDetails(sec.querySelector("[name=edu_details]")),
            tags: Array.from(
              sec.querySelector("[name=edu_tags]").selectedOptions
            ).map((opt) => opt.value),
            icon: sec.querySelector("[name=edu_icon]").value,
          }));

          const contactLinksArr = Array.from(
            document.querySelectorAll("#contactFields .section")
          ).map((sec) => ({
            label: sec.querySelector("[name=contact_label]").value,
            link: sec.querySelector("[name=contact_link]").value,
            icon: sec.querySelector("[name=contact_icon]").value,
          }));

          const footerArr = Array.from(
            document.querySelectorAll("#footerFields .section")
          ).map((sec) => ({
            label: sec.querySelector("[name=footer_label]").value,
            data: sec
              .querySelector("[name=footer_data]")
              .value.split("\n")
              .map((line) => {
                const [text, link] = line.split("|").map((s) => s.trim());
                return link ? { text, link } : text;
              })
              .filter(Boolean),
          }));

          const json = {
            bio: bioArr,
            skills: skillsArr,
            experience: experienceArr,
            education: educationArr,
            contactLinks: contactLinksArr,
            footer: footerArr,
          };

          document.getElementById("output").textContent = JSON.stringify(
            json,
            null,
            2
          );
        });

      function copyJSON() {
        const text = document.getElementById("output").textContent;
        navigator.clipboard.writeText(text).then(() => {
          alert("JSON copied! Add this to your portfolio website -> data.js.");
        });
      }
      function prefillTimeline(entries, addEntry, prefix) {
        entries.forEach((entry) => {
          const row = addEntry(entry.tags);
          for (const field of ["title", "duration", "subtitle", "icon"]) {
            row.querySelector(`[name=${prefix}_${field}]`).value = entry[field];
          }

          const details = row.querySelector(`[name=${prefix}_details]`);
          details.value = entry.details.join(", ");
          defaultDetails.set(details, entry.details);
        });
      }

      function prefillForm(prefillData) {
        const bioContainer = document.getElementById("bioFields");
        bioContainer.innerHTML = "";
        prefillData.bio.forEach((line) => {
          const textarea = document.createElement("textarea");
          textarea.value = line;
          bioContainer.appendChild(textarea);
        });

        skillsList.push(...prefillData.skills.map(({ name }) => name));
        populateSkills();
        Array.from(skillsSelect.options).forEach((opt) => { opt.selected = true; });

        prefillTimeline(prefillData.experience, addExperience, "exp");
        prefillTimeline(prefillData.education, addEducation, "edu");

        // Contact Links
        prefillData.contactLinks.forEach((contact) => {
          addContact();
          const sec = document.querySelectorAll("#contactFields .section");
          const last = sec[sec.length - 1];
          last.querySelector("[name=contact_label]").value = contact.label;
          last.querySelector("[name=contact_link]").value = contact.link;
          last.querySelector("[name=contact_icon]").value = contact.icon;
        });

        // Footer
        prefillData.footer.forEach((foot) => {
          addFooter();
          const sec = document.querySelectorAll("#footerFields .section");
          const last = sec[sec.length - 1];
          last.querySelector("[name=footer_label]").value = foot.label;
          last.querySelector("[name=footer_data]").value = foot.data
            .map((item) =>
              typeof item === "string"
                ? item
                : `${item.text}|${item.link || ""}`
            )
            .join("\n");
        });
      }

      window.addEventListener("DOMContentLoaded", async () => {
        try {
          const { getPortfolioData } = await import("{{ asset('user-data/data.js') }}");
          prefillForm(getPortfolioData());
        } catch (error) {
          console.warn("Portfolio defaults are unavailable.", error);
        } finally {
          form.inert = false;
        }
      });
    </script>
</body>

</html>
