import Image from "next/image";

interface Props {
  imgUrl: string;
  title: string;
  href?: string;
}

const ProfileLink = ({ imgUrl, title, href }: Props) => (
  <div className="flex-center gap-1">
    <Image src={imgUrl} alt="" width={20} height={20} />
    {href ? (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="paragraph-medium break-all text-link-100"
      >
        {title}
      </a>
    ) : (
      <p className="paragraph-medium text-dark400_light700">{title}</p>
    )}
  </div>
);

export default ProfileLink;
