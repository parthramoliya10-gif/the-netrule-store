-- Run after this email has registered through the storefront.
update public.profiles
set role = 'admin'
where lower(email) = lower('parthramoliya10@gmail.com');
