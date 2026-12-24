-- ==========================================================================
-- 밸류업컨설팅 (homepage_11) Supabase 초기 설정 SQL
-- 사용 방법:
--   1. Supabase 대시보드 → 왼쪽 메뉴 [SQL Editor] → [New query]
--   2. 이 파일 전체를 복사해서 붙여넣고 [Run] 클릭
--   3. 맨 아래 [관리자 등록] 주석의 이메일을 대표님 계정 이메일로 바꿔 한 번 더 실행
-- ==========================================================================

-- 1. 관리자 목록 테이블 (등록된 관리자 계정만 쓰기/업로드/삭제 가능)
create table if not exists public.site_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.site_admins enable row level security;

drop policy if exists "Admins can read own admin row" on public.site_admins;
create policy "Admins can read own admin row"
  on public.site_admins
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- 2. 새소식 테이블
create table if not exists public.news_items (
  id bigint generated always as identity primary key,
  title text not null,
  published_date text not null,
  link text not null default 'cases.html',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists news_items_sort_idx
  on public.news_items (sort_order asc, id desc);

alter table public.news_items enable row level security;

grant select on public.news_items to anon, authenticated;
grant insert, update, delete on public.news_items to authenticated;

drop policy if exists "Public can read news" on public.news_items;
create policy "Public can read news"
  on public.news_items
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert news" on public.news_items;
create policy "Admins can insert news"
  on public.news_items
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.site_admins
      where user_id = (select auth.uid())
    )
  );

drop policy if exists "Admins can update news" on public.news_items;
create policy "Admins can update news"
  on public.news_items
  for update
  to authenticated
  using (
    exists (
      select 1 from public.site_admins
      where user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.site_admins
      where user_id = (select auth.uid())
    )
  );

drop policy if exists "Admins can delete news" on public.news_items;
create policy "Admins can delete news"
  on public.news_items
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.site_admins
      where user_id = (select auth.uid())
    )
  );

-- 3. 교육 현장 사진 카드 테이블
create table if not exists public.gallery_items (
  id bigint generated always as identity primary key,
  title text not null,
  image_url text not null,
  storage_path text,
  alt_text text not null default '교육 현장 사진',
  link text not null default 'cases.html',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists gallery_items_sort_idx
  on public.gallery_items (sort_order asc, id desc);

alter table public.gallery_items enable row level security;

grant select on public.gallery_items to anon, authenticated;
grant insert, update, delete on public.gallery_items to authenticated;

drop policy if exists "Public can read gallery" on public.gallery_items;
create policy "Public can read gallery"
  on public.gallery_items
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert gallery" on public.gallery_items;
create policy "Admins can insert gallery"
  on public.gallery_items
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.site_admins
      where user_id = (select auth.uid())
    )
  );

drop policy if exists "Admins can update gallery" on public.gallery_items;
create policy "Admins can update gallery"
  on public.gallery_items
  for update
  to authenticated
  using (
    exists (
      select 1 from public.site_admins
      where user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.site_admins
      where user_id = (select auth.uid())
    )
  );

drop policy if exists "Admins can delete gallery" on public.gallery_items;
create policy "Admins can delete gallery"
  on public.gallery_items
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.site_admins
      where user_id = (select auth.uid())
    )
  );

-- 4. 교육 현장 사진용 Storage 버킷 생성 (공개 읽기, 관리자만 업로드·수정·삭제)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'gallery-images',
  'gallery-images',
  true,
  5242880, -- 최대 5MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

drop policy if exists "Public can view gallery images" on storage.objects;
create policy "Public can view gallery images"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'gallery-images');

drop policy if exists "Admins can upload gallery images" on storage.objects;
create policy "Admins can upload gallery images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'gallery-images'
    and exists (
      select 1 from public.site_admins
      where user_id = (select auth.uid())
    )
  );

drop policy if exists "Admins can update gallery images" on storage.objects;
create policy "Admins can update gallery images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'gallery-images'
    and exists (
      select 1 from public.site_admins
      where user_id = (select auth.uid())
    )
  )
  with check (
    bucket_id = 'gallery-images'
    and exists (
      select 1 from public.site_admins
      where user_id = (select auth.uid())
    )
  );

drop policy if exists "Admins can delete gallery images" on storage.objects;
create policy "Admins can delete gallery images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'gallery-images'
    and exists (
      select 1 from public.site_admins
      where user_id = (select auth.uid())
    )
  );

-- 5. 초기 기본 데이터 (테이블이 비어 있을 때만 1회 삽입)
insert into public.news_items (title, published_date, link, sort_order)
select * from (values
  ('2026년 공공기관 생성형 AI 행정 실무 과정 개편 안내', '2026.03', 'programs.html?category=ai', 1),
  ('고위직 별도 청렴·이해충돌방지 맞춤형 교안 지원', '2026.02', 'programs.html?category=integrity', 2),
  ('공공기관 소액 수의계약 및 표준 행정 서류 원스톱 안내', '2026.01', 'process.html', 3),
  ('최근 출강 및 위탁 교육 이력 안내 페이지 개편', '2026.01', 'cases.html', 4)
) as v(title, published_date, link, sort_order)
where not exists (select 1 from public.news_items);

insert into public.gallery_items (title, image_url, alt_text, link, sort_order)
select * from (values
  ('생성형 AI 보고서 실습', 'images/gallery-ai.jpg', '생성형 AI 보고서 실습 현장', 'cases.html', 1),
  ('고위직 청렴 사례 워크숍', 'images/gallery-integrity.jpg', '고위직 청렴 사례 워크숍 현장', 'cases.html', 2),
  ('특이민원 응대 · 감정회복', 'images/gallery-minwon.jpg', '특이민원 응대 감정회복 과정 현장', 'cases.html', 3),
  ('신규자 · 부서 소통 워크숍', 'images/gallery-leadership.jpg', '신규자 및 부서 소통 워크숍 현장', 'cases.html', 4)
) as v(title, image_url, alt_text, link, sort_order)
where not exists (select 1 from public.gallery_items);

-- ==========================================================================
-- ★ [마지막 단계] 관리자 계정 등록
-- Supabase 대시보드 → [Authentication] → [Users] → [Add user]로 관리자 계정을 만든 뒤,
-- 아래 두 줄의 주석(--)을 풀고 이메일만 본인 계정으로 바꿔 한 번 실행하세요!
-- ==========================================================================
-- insert into public.site_admins (user_id)
-- select id from auth.users where email = '여기에_관리자_이메일@example.com'
-- on conflict do nothing;
