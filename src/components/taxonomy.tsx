import {
  MVBlog,
  MVNews,
  SidebarContent,
  SiteTaxonomies,
  TaxonomyPage,
} from "@/lib/types/misc";
import { FC, Fragment } from "react";
import Container from "./shared/container";
import NewsCard from "./cards/news-card";
import BlogCard from "./cards/blog-card";
import Link from "next/link";
import Sidebar from "./blog/sidebar";

type Props = {
  data: TaxonomyPage;
  postType: "news" | "post";
  categories: SiteTaxonomies;
  sidebar?: SidebarContent | null;
};

const Taxonomy: FC<Props> = ({ data, postType, categories, sidebar }) => {
  const hasImage = !!data.taxonomy.image;

  return (
    <div className="mt-24">
      <div
        className={`flex items-center bg-cover bg-center bg-no-repeat min-h-72 relative overflow-hidden${hasImage ? "" : " bg-blue-900"}`}
        style={hasImage ? { backgroundImage: `url(${data.taxonomy.image})` } : undefined}
      >
        {hasImage ? (
          /* Blue-tinted gradient over photo — keeps brand feel */
          <div className="absolute inset-0 bg-gradient-to-r from-blue-900/80 via-blue-900/50 to-black/40" />
        ) : (
          /* Full gradient when no photo is set in WordPress */
          <>
            <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900" />
            {/* Mountain range outline — decorative, bottom-anchored */}
            <svg
              className="absolute bottom-0 left-0 w-full opacity-10"
              viewBox="0 0 1440 160"
              preserveAspectRatio="none"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M0 160 L180 60 L300 110 L460 20 L580 90 L720 0 L860 80 L980 30 L1100 100 L1260 40 L1440 90 L1440 160 Z"
                fill="white"
              />
              <path
                d="M0 160 L120 100 L220 130 L360 70 L480 120 L600 50 L740 110 L860 55 L1000 120 L1140 65 L1300 115 L1440 75 L1440 160 Z"
                fill="white"
                opacity="0.5"
              />
            </svg>
          </>
        )}
        <Container className="relative z-10 text-white py-12">
          <h1 className="text-4xl font-bold mb-1">{data.taxonomy.term}</h1>
          {data.taxonomy.description && (
            <p className="text-lg text-blue-200 max-w-2xl">{data.taxonomy.description}</p>
          )}
        </Container>
      </div>
      <div className="bg-primary py-4">
        <Container className="flex items-center gap-3 flex-wrap">
          {(postType === "news"
            ? categories.news_categories
            : categories.categories
          ).map((cat) => {
            return (
              <Link
                href={`/${postType === "news" ? "news-category" : "category"}/${
                  cat.slug
                }`}
                key={cat.term_id}
                className="text-white text-sm hover:underline border-1 border-white/20 px-2 py-1 rounded-md"
              >
                {cat.name}
              </Link>
            );
          })}
        </Container>
      </div>
      <Container className="py-20 flex flex-col lg:flex-row gap-4">
        <div className="w-full xl:w-3/4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
            {data.data.map((item) => (
              <Fragment key={item.id}>
                {postType === "news" ? (
                  <NewsCard news={item as MVNews} />
                ) : (
                  <BlogCard blog={item as MVBlog} />
                )}
              </Fragment>
            ))}
          </div>
        </div>
        <div className="w-full xl:w-1/4">
          {sidebar && <Sidebar sidebar={sidebar} />}
        </div>
      </Container>
    </div>
  );
};

export default Taxonomy;
