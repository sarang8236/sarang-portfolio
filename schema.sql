-- Create the owner in Authentication > Users first. Replace UUID below.
-- Run this script ONCE in your Supabase SQL Editor.
begin;
create table public.portfolio (
 id integer primary key check (id=1),
 owner_id uuid not null references auth.users(id),
 content jsonb not null check (jsonb_typeof(content)='object')
);
alter table public.portfolio enable row level security;
revoke all on public.portfolio from anon, authenticated;
grant select on public.portfolio to anon, authenticated;
grant update(content) on public.portfolio to authenticated;
create policy "Anyone may read portfolio" on public.portfolio for select to anon, authenticated using (true);
create policy "Owner may update content" on public.portfolio for update to authenticated using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id);
insert into public.portfolio(id,owner_id,content) values (1,'18118730-3fe9-47a8-88de-efd6f4e2535d'::uuid,$portfolio${
  "profile": {
    "name": "Sarang Wani",
    "title": "Software Developer",
    "location": "Nashik, Maharashtra, India",
    "tagline": "Python · MERN Stack · Full-Stack Web Development",
    "about": "B.Tech Computer Science student at Parul University with hands-on experience building full-stack web applications using the MERN stack and PHP/MySQL. Currently developing BluffCheck, a Python tool that evaluates AI-generated unit tests using mutation testing. Focused on writing clean, reliable, well-tested code and solving complex problems.",
    "availability": "Seeking a software development internship",
    "email": "sarangwanicm@gmail.com",
    "phone": "",
    "linkedin": "https://www.linkedin.com/in/sarang-wani-17086327a",
    "github": "https://github.com/sarang8236",
    "photo": "",
    "resume": ""
  },
  "skills": [
    {
      "id": "s1",
      "title": "Programming languages",
      "items": "Python, Java, C, C++, JavaScript, PHP, SQL"
    },
    {
      "id": "s2",
      "title": "Web development",
      "items": "HTML, CSS, Bootstrap, React.js, Node.js, Express.js, REST APIs, API Integration"
    },
    {
      "id": "s3",
      "title": "Databases",
      "items": "MongoDB, MySQL"
    },
    {
      "id": "s4",
      "title": "Testing and quality",
      "items": "Unit Testing, Test-Driven Development, Mutation Testing"
    },
    {
      "id": "s5",
      "title": "Core concepts",
      "items": "Data Structures and Algorithms, Object-Oriented Programming (OOP)"
    }
  ],
  "projects": [
    {
      "id": "p1",
      "title": "BluffCheck",
      "status": "In progress",
      "description": "A Python tool that measures the effectiveness of AI-generated unit tests using mutation testing.",
      "details": "Introduces small, controlled changes (mutants) into source code and checks whether tests detect them. Uses mutation score as a quality metric and applies modular Python and test-driven development practices.",
      "tech": "Python, Mutation Testing, Unit Testing, TDD",
      "image": "",
      "repo": "",
      "demo": ""
    }
  ],
  "experience": [
    {
      "id": "x1",
      "title": "Industrial Trainee",
      "organization": "Cipher Technologies",
      "period": "May 2023 – July 2023",
      "details": "Developed and maintained dynamic web applications using PHP, MySQL and JavaScript.\nWrote reusable, maintainable code following web development best practices.\nIntegrated third-party APIs for communication between back-end services and front-end interfaces."
    }
  ],
  "education": [
    {
      "id": "e1",
      "title": "B.Tech, Computer Science and Engineering",
      "organization": "Parul University",
      "period": "Currently pursuing",
      "grade": "CGPA: 7.34 / 10.0"
    },
    {
      "id": "e2",
      "title": "Diploma, Computer Technology",
      "organization": "Government Polytechnic Ahmednagar",
      "period": "2021 – 2024",
      "grade": "GPA: 7.3 / 10.0"
    },
    {
      "id": "e3",
      "title": "S.S.C.",
      "organization": "Boys’ Town Public School",
      "period": "2011 – 2021",
      "grade": "GPA: 8.4 / 10.0"
    }
  ],
  "certificates": [
    {
      "id": "c1",
      "title": "MERN Full Stack Web Development",
      "organization": "NxtWave",
      "period": "Ongoing",
      "details": "Building scalable web applications with MongoDB, Express.js, React.js and Node.js, with a focus on RESTful APIs and responsive UI/UX design.",
      "file": "",
      "verify": ""
    }
  ],
  "achievements": [],
  "languages": [
    {
      "id": "l1",
      "title": "Marathi"
    },
    {
      "id": "l2",
      "title": "English"
    },
    {
      "id": "l3",
      "title": "Hindi"
    }
  ]
}$portfolio$::jsonb);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('portfolio-assets','portfolio-assets',true,10485760,array['image/jpeg','image/png','image/webp','application/pdf']);
create policy "Owner uploads portfolio assets" on storage.objects for insert to authenticated with check (bucket_id='portfolio-assets' and (storage.foldername(name))[1]=(select auth.uid())::text and exists (select 1 from public.portfolio where id=1 and owner_id=(select auth.uid())));
-- Public bucket files can be fetched directly by URL. Only the owner may upload.
commit;
