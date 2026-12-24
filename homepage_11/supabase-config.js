/* ==========================================================================
   ★ [Supabase 연결 설정 파일]
   Supabase 대시보드 → [Project Settings] → [API] 에서 아래 2가지를 복사해 붙여넣으세요.
   ※ 주의: 반드시 공개용 키(Publishable key 또는 anon public key)만 넣으세요!
           (service_role / secret key는 절대 여기에 넣으면 안 됩니다.)
   ========================================================================== */
window.VALUEUP_SUPABASE_CONFIG = {
  // 예: "https://abcdefghijklmno.supabase.co"
  url: "",

  // 예: "sb_publishable_..." 또는 "eyJhbGciOi..."
  publishableKey: "",

  // 사진이 저장되는 Storage 버킷 이름 (supabase-setup.sql 기본값)
  galleryBucket: "gallery-images",
};
