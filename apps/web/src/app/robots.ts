import type {MetadataRoute} from "next";
export default function robots():MetadataRoute.Robots{return {rules:{userAgent:"*",allow:"/",disallow:["/dashboard","/register","/login","/forgot-password","/reset-password","/confirm-email","/api/"]},sitemap:"/sitemap.xml"}}
