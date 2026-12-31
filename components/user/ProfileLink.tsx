import Image from "next/image";

interface Props {
  imgUrl: string;
  title: string;
  href?: string;
}

const ProfileLink = ({ imgUrl, title, href }: Props) => (
  <div className="flex-center gap-1">
    <Image src={imgUrl} alt="" width={18} height={18} />
    {href ? (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="body-medium break-all text-link-100"
      >
        {title}
      </a>
    ) : (
      <p className="body-medium text-dark400_light700">{title}</p>
    )}
  </div>
);

export default ProfileLink;
