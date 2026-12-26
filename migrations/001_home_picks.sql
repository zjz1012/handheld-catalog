create table if not exists home_picks (
  id text primary key,
  config text not null,
  updated_at text not null
);
