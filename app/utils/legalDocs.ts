/**
 * 临时内容：四份法律条款（服务条款、隐私政策、Cookie 政策、短信政策）的中英文正文，等负责人迁进 CMS 后删掉这个文件。
 *
 * 状态：草稿，尚未经律师审阅。其中下面几处是按常见做法或网站现状写的，上正式站之前要由公司确认：
 *  - 适用法律与管辖（马萨诸塞州、萨福克县法院），没有写强制仲裁；
 *  - “不出售个人信息”“不为他人营销而分享”是否符合公司线下的实际做法，尤其是与关联公司之间；
 *  - 数据会在哪些国家处理、保存多久；
 *  - 公司是否真的发送营销短信。现在的表单只收集电话，没有单独的短信同意勾选框。
 *
 * 隐私政策里访问记录、位置、联系点击的内容和保存期限，对应 app/composables/useVisitLog.ts 与后端 UswooOfficialConfig::VISIT_RETENTION_DAYS，两边要一起改；
 * 后端接口没有上线之前，不要发布这份文字。
 * Cookie 政策写的是网站的真实情况（不设 Cookie，只用本地存储）。以后接入统计、广告或内嵌视频，要同时改隐私政策和 Cookie 政策。
 * 正文里的 {email}、{phone} 由页面换成 CMS「全站通用」里的联系方式。
 */

import type { LegalSlug } from "~/utils/legalLinks";

/** [英文, 中文] */
export type LegalText = readonly [en: string, zh: string];
export interface LegalSection {
  title: LegalText;
  /** 字符串对是一段文字，list 是一组要点 */
  blocks: readonly (LegalText | { readonly list: readonly LegalText[] })[];
}
export interface LegalDoc {
  description: LegalText;
  intro: readonly LegalText[];
  sections: readonly LegalSection[];
}

/** 生效日期（四份相同），改了正文要同时改这里 */
export const LEGAL_UPDATED: LegalText = ["December 17, 2026", "2026年12月17日"];

/** 公司主体，与页脚法律声明一致；四份条款共用 */
const ENTITIES: LegalText = [
  "In this document, “USWOO,” “we,” “us” and “our” mean Boston USWOO Realty LLC, USWOO Realty LLC, Airea LLC, USWOO NJ LLC and North America Service Center for Chinese Students, LLC, each an affiliate of Overseas Student Service Corp. The company that provides a particular service to you is the one named in your agreement or licensed where the property is located.",
  "本文件中的“USWOO”“美窝”或“我们”，指 Boston USWOO Realty LLC、USWOO Realty LLC、Airea LLC、USWOO NJ LLC 及 North America Service Center for Chinese Students, LLC，上述公司均为 Overseas Student Service Corp. 的关联公司。具体向您提供服务的，是您所签协议中列明的公司，或在房源所在地持有牌照的公司。"
];
const LANGUAGE: LegalText = [
  "This document is provided in English and Chinese. If the two versions differ, the English version controls to the extent the law allows.",
  "本文件提供英文和中文两个版本。如两者不一致，在法律允许的范围内以英文版本为准。"
];

const TERMS: LegalDoc = {
  description: ["The terms that apply when you use the USWOO website and its tools.", "使用 USWOO 美窝网站及其功能时适用的条款。"],
  intro: [
    ["These Terms of Service (“Terms”) govern your use of the USWOO website, including its listings, maps, forms and AI assistant (together, the “Site”). By using the Site, you agree to these Terms. If you do not agree, please do not use the Site.", "本服务条款（“本条款”）适用于您对 USWOO 网站及其房源信息、地图、表单和 AI 助手（合称“本网站”）的使用。使用本网站即表示您同意本条款；如不同意，请不要使用本网站。"],
    ENTITIES
  ],
  sections: [
    {
      title: ["Who may use the Site", "谁可以使用本网站"],
      blocks: [
        ["You must be at least 18 years old, or use the Site with the involvement of a parent or guardian. The Site is not directed to children under 13.", "您须年满 18 周岁，或在父母、监护人参与下使用本网站。本网站不面向未满 13 周岁的儿童。"]
      ]
    },
    {
      title: ["No brokerage relationship from using the Site", "使用本网站不构成经纪代理关系"],
      blocks: [
        ["Browsing the Site, sending an enquiry or chatting with our AI assistant does not by itself make us your agent or broker. An agency relationship begins only as provided by law and, where required, by a signed agreement or disclosure. Any broker fee or other charge will be set out in a separate written agreement or disclosure.", "浏览本网站、提交咨询或与 AI 助手对话，本身并不使我们成为您的代理人或经纪人。代理关系仅依法律规定成立；法律要求签署协议或披露文件的，以签署为准。任何经纪费用或其他收费，均以单独的书面协议或披露文件为准。"],
        ["Nothing on the Site is legal, tax, financial or immigration advice, or an offer to lease or sell that can be accepted through the Site.", "本网站的任何内容均不构成法律、税务、财务或移民建议，也不构成可通过本网站直接承诺成立的出租或出售要约。"]
      ]
    },
    {
      title: ["Listings and property information", "房源与物业信息"],
      blocks: [
        ["Listing details come from landlords, developers, property managers and other sources we believe to be reliable, but we do not guarantee them. In particular:", "房源信息来自房东、开发商、物业管理方以及我们认为可靠的其他来源，但我们不作保证。特别提请注意："],
        {
          list: [
            ["Rent, price, availability, incentives, fees and lease terms can change or be withdrawn at any time without notice.", "租金、价格、可租售状态、优惠、费用和租约条款可能随时变更或撤回，恕不另行通知。"],
            ["Floor plans, square footage, distances and map positions are approximate.", "户型图、面积、距离和地图位置均为近似值。"],
            ["Photos, videos and renderings may show a model unit, a similar unit or an earlier condition.", "照片、视频和效果图展示的可能是样板间、同类单元或较早时的状况。"],
            ["Names and logos of buildings and developers identify the property and do not imply that the owner endorses us.", "楼盘及开发商的名称和标识仅用于指明物业，不表示其所有人为我们背书。"]
          ]
        },
        ["Please verify anything important to you before you apply, pay or sign.", "在申请、付款或签约之前，请自行核实对您重要的所有信息。"]
      ]
    },
    {
      title: ["Fair housing", "公平住房"],
      blocks: [
        ["We support equal housing opportunity and comply with the federal Fair Housing Act and applicable state and local fair housing laws. You may not use the Site to discriminate, or to ask us to discriminate, against anyone on a basis protected by law.", "我们支持平等住房机会，遵守联邦《公平住房法》及适用的州与地方公平住房法律。您不得利用本网站，或要求我们，基于任何受法律保护的特征歧视他人。"]
      ]
    },
    {
      title: ["AI assistant", "AI 助手"],
      blocks: [
        ["The AI assistant generates answers automatically. Its answers can be incomplete, outdated or wrong, and are not a commitment by USWOO. Confirm rent, availability, fees, building policies and deadlines with a licensed agent before relying on them.", "AI 助手的回答由系统自动生成，可能不完整、过时或有误，不构成 USWOO 的承诺。租金、可租状态、费用、楼盘政策和截止日期等信息，请在依赖之前与持牌经纪人确认。"],
        ["Please do not enter Social Security, passport, visa, bank or card numbers, or other sensitive information, into the chat.", "请勿在对话中输入社会安全号码、护照、签证、银行账户、银行卡号码或其他敏感信息。"]
      ]
    },
    {
      title: ["Using the Site properly", "合理使用"],
      blocks: [
        ["We give you a personal, limited, revocable and non-transferable right to use the Site for your own housing search. You agree not to:", "我们授予您一项个人的、有限的、可撤销且不可转让的权利，供您为自己找房之目的使用本网站。您同意不会："],
        {
          list: [
            ["break the law, or infringe or violate anyone’s rights;", "违反法律，或侵犯他人权利；"],
            ["scrape, harvest or bulk-copy listings, images or other content, or use them to build a competing product or train a model, without our written permission;", "未经我们书面许可，抓取、采集或批量复制房源、图片或其他内容，或将其用于开发竞争产品或训练模型；"],
            ["submit false information, impersonate anyone, or send spam;", "提交虚假信息、冒充他人或发送垃圾信息；"],
            ["introduce malicious code, probe or bypass security, or overload the Site.", "植入恶意代码、探测或绕过安全措施，或使本网站超负荷运行。"]
          ]
        },
        ["We may limit or block access where we reasonably believe these Terms have been broken.", "如我们有合理理由认为本条款被违反，可限制或阻止访问。"]
      ]
    },
    {
      title: ["What you send us", "您提交的内容"],
      blocks: [
        ["You keep ownership of the messages, files and résumés you send us. You allow us to use them to respond to you, provide our services and run our business, as described in our Privacy Policy. You confirm that you have the right to share what you send. We will not publish your message as a testimonial without your permission.", "您发送给我们的留言、文件和简历仍归您所有。您允许我们按照《隐私政策》的说明使用这些内容，用于回复您、提供服务和经营业务，并确认您有权提供这些内容。未经您许可，我们不会将您的留言作为客户评价公开发布。"]
      ]
    },
    {
      title: ["Intellectual property and copyright complaints", "知识产权与版权投诉"],
      blocks: [
        ["The Site’s text, design, graphics, software and the USWOO name and logo belong to us or our licensors. Other trademarks belong to their owners. You may share links to our pages; other reuse needs our written permission.", "本网站的文字、设计、图形、软件以及 USWOO 名称和标识归我们或我们的许可方所有，其他商标归各自所有人所有。您可以分享本网站页面的链接；其他形式的使用须经我们书面许可。"],
        ["If you believe something on the Site infringes your copyright, write to {email} with: the work concerned; the page where the material appears; your contact details; a statement that you believe in good faith the use is not authorized; a statement, under penalty of perjury, that your notice is accurate and that you are the owner or authorized to act for the owner; and your physical or electronic signature.", "如您认为本网站的内容侵犯了您的版权，请发送邮件至 {email}，并写明：涉及的作品；相关内容所在的页面；您的联系方式；您善意相信该使用未获授权的声明；在承担伪证责任的前提下，声明通知内容准确且您是权利人或其授权代表；以及您的手写或电子签名。"]
      ]
    },
    {
      title: ["Other websites and services", "第三方网站与服务"],
      blocks: [
        ["The Site links to or relies on services run by others, such as maps, video, WeChat and WhatsApp. Their own terms and privacy policies apply, and we are not responsible for them.", "本网站会链接到或使用他人运营的服务，例如地图、视频、微信和 WhatsApp。这些服务适用其各自的条款和隐私政策，我们不对其负责。"]
      ]
    },
    {
      title: ["Electronic communications", "电子通讯"],
      blocks: [
        ["When you contact us electronically, you agree that we may reply electronically. Marketing emails are sent only if you sign up, and every one has an unsubscribe link. Text messages are covered by our Messaging Policy.", "您以电子方式联系我们，即同意我们以电子方式回复。营销邮件仅在您订阅后发送，且每封都附有退订链接。短信适用我们的《短信政策》。"]
      ]
    },
    {
      title: ["Disclaimers", "免责声明"],
      blocks: [
        ["To the fullest extent the law allows, the Site is provided “as is” and “as available,” without warranties of any kind, including implied warranties of merchantability, fitness for a particular purpose and non-infringement. We do not promise that the Site will be uninterrupted or free of errors.", "在法律允许的最大范围内，本网站按“现状”和“可用”状态提供，不附带任何形式的保证，包括关于适销性、特定用途适用性和不侵权的默示保证。我们不承诺本网站不会中断或没有错误。"]
      ]
    },
    {
      title: ["Limits on liability", "责任限制"],
      blocks: [
        ["To the fullest extent the law allows, we are not liable for indirect, incidental, special, consequential or punitive damages, or for lost profits or data, arising from your use of the Site. Our total liability arising from your use of the Site will not exceed US$100.", "在法律允许的最大范围内，对于因使用本网站产生的间接、附带、特殊、后果性或惩罚性损害，以及利润或数据损失，我们不承担责任。因您使用本网站而产生的全部责任，总额不超过 100 美元。"],
        ["These limits do not apply to liability that cannot be limited by law, including rights you have under consumer protection, licensing or fair housing laws, and they do not change our duties under a separate brokerage agreement.", "上述限制不适用于法律规定不得限制的责任，包括您依消费者保护、执照监管或公平住房法律享有的权利，也不改变我们在单独的经纪协议项下的义务。"]
      ]
    },
    {
      title: ["Your responsibility for misuse", "因不当使用产生的责任"],
      blocks: [
        ["To the extent the law allows, you agree to cover reasonable losses and costs we incur from third-party claims caused by your unlawful use of the Site or your breach of these Terms.", "在法律允许的范围内，如因您非法使用本网站或违反本条款而引起第三方索赔，您同意承担我们由此产生的合理损失和费用。"]
      ]
    },
    {
      title: ["Governing law and disputes", "适用法律与争议解决"],
      blocks: [
        ["Please contact us first so we can try to resolve the problem informally. These Terms are governed by the laws of the Commonwealth of Massachusetts, without regard to its conflict-of-law rules. Disputes about the Site that we cannot resolve will be brought in the state or federal courts located in Suffolk County, Massachusetts. Mandatory consumer protections, and your right to file a complaint with a government or licensing agency where you live, are not affected.", "如有问题，请先与我们联系，以便尽量协商解决。本条款适用马萨诸塞州法律，不适用其冲突法规则。与本网站有关且无法协商解决的争议，由位于马萨诸塞州萨福克县（Suffolk County）的州法院或联邦法院管辖。您依法享有的强制性消费者保护，以及向居住地政府或执照监管机构投诉的权利，不受影响。"]
      ]
    },
    {
      title: ["Changes and other terms", "变更与其他条款"],
      blocks: [
        ["We may update the Site or these Terms. The date at the top shows the latest version, and changes apply from that date onward. If part of these Terms cannot be enforced, the rest stays in effect. If we do not enforce a term right away, we have not waived it.", "我们可能更新本网站或本条款。页面顶部的日期为最新版本的日期，变更自该日期起适用。本条款部分内容无法执行的，其余内容继续有效。我们未立即执行某项条款，不代表放弃该条款。"],
        LANGUAGE
      ]
    }
  ]
};

const PRIVACY: LegalDoc = {
  description: ["What personal information USWOO collects, how we use and share it, and the choices you have.", "USWOO 收集哪些个人信息、如何使用和分享，以及您可以作出的选择。"],
  intro: [
    ["This Privacy Policy explains how we handle personal information collected through the USWOO website and when you contact us about our services. If you sign a lease application, brokerage agreement or other document with us, the notices given with that document also apply.", "本隐私政策说明我们如何处理通过 USWOO 网站以及您就服务与我们联系时收集的个人信息。如您与我们签署租房申请、经纪协议或其他文件，随该文件提供的说明同样适用。"],
    ENTITIES
  ],
  sections: [
    {
      title: ["Information you give us", "您提供给我们的信息"],
      blocks: [
        {
          list: [
            ["Enquiries: your name, email, phone number, WeChat ID, your message, and the building or listing you are asking about.", "咨询：您的姓名、邮箱、电话、微信号、留言，以及您咨询的楼盘或房源。"],
            ["AI assistant: the messages you type and the search preferences you mention, such as city, budget, move-in date and number of bedrooms.", "AI 助手：您输入的对话内容，以及您提到的找房条件，例如城市、预算、入住时间和卧室数量。"],
            ["Newsletter: your email address and the region you signed up from.", "邮件订阅：您的邮箱地址，以及订阅时所在页面的地区。"],
            ["Job applications: your contact details, résumé and anything else you include.", "职位申请：您的联系方式、简历以及您提供的其他内容。"],
            ["Conversations with our team by phone, email, text, WeChat or WhatsApp.", "您通过电话、邮件、短信、微信或 WhatsApp 与我们团队的沟通内容。"]
          ]
        },
        ["Please do not send Social Security, passport, visa, bank or card numbers through the website’s forms or chat. If a rental application needs them, we or the landlord will tell you how to provide them.", "请勿通过网站表单或对话发送社会安全号码、护照、签证、银行账户或银行卡号码。如租房申请需要这些信息，我们或房东会告知您提供的方式。"]
      ]
    },
    {
      title: ["Information collected automatically", "自动收集的信息"],
      blocks: [
        {
          list: [
            ["Server records: IP address, browser and device type, pages requested, and the date and time. We use these to run and protect the website and to study demand and market trends.", "服务器记录：IP 地址、浏览器和设备类型、访问的页面以及日期和时间，用于运行和保护网站，以及分析需求和市场趋势。"],
            ["Contact clicks: when someone clicks a phone number, email address or QR code, we record the action, the page, the related building, and the date and time. We do not attach your name or contact details.", "联系方式点击：有人点击电话、邮箱或二维码时，我们会记录该动作、所在页面、相关楼盘以及日期和时间，不附带您的姓名或联系方式。"],
            ["Location: on your first visit your browser may ask to share your location. If you allow it, your browser compares it with our city list to choose the nearest city. We then save an approximate location, rounded to about one kilometer (0.6 mile), with the nearest city and the date and time, to study where our visitors are looking for homes. Your exact coordinates are not sent to us, and the saved location is not linked to your name, contact details or IP address. You can decline and choose a city yourself. If you have already allowed location for this site, we may compare it again on later visits, for example to suggest switching when you seem to be in a different city from the one we remembered; that comparison happens in your browser and does not save a location.", "位置：首次访问时，浏览器可能询问是否共享位置。如您允许，浏览器会在您的设备上将位置与我们的城市列表比对，选出最近的城市。我们随后会保存一个大致位置（精确到约一公里）、最近的城市以及日期和时间，用于了解访客在哪些地方找房。您的精确坐标不会发送给我们，所保存的位置也不与您的姓名、联系方式或 IP 地址关联。您可以拒绝，并自行选择城市。如您已经允许本网站使用位置，之后访问时我们可能再次比对，例如发现您所在的城市与我们记住的不一致时，建议您切换；这种比对在您的浏览器中完成，不会保存位置。"]
          ]
        },
        ["Our Cookie Policy explains what is stored in your browser.", "《Cookie 政策》说明了浏览器中会保存哪些内容。"]
      ]
    },
    {
      title: ["Information from others", "来自他人的信息"],
      blocks: [
        ["We may receive information about you from a person who refers you or searches with you, from landlords and property managers involved in your search, or from our affiliates where you have asked for their services.", "我们可能从推荐您或与您一同找房的人、参与您找房过程的房东和物业管理方，或您曾请求服务的关联公司处，获得与您有关的信息。"]
      ]
    },
    {
      title: ["How we use information", "我们如何使用信息"],
      blocks: [
        {
          list: [
            ["answer your enquiry, arrange tours and help you rent, buy, sell or settle in;", "回复咨询、安排看房，协助您租房、买房、卖房或安顿生活；"],
            ["run the AI assistant and connect you with an agent;", "运行 AI 助手，并为您联系经纪人；"],
            ["send marketing emails you have asked for;", "发送您订阅的营销邮件；"],
            ["review job applications;", "处理职位申请；"],
            ["maintain, secure and improve the website and our services;", "维护、保护并改进网站和服务；"],
            ["carry out market research and analysis, such as which areas and buildings attract interest;", "开展市场调研和分析，例如了解哪些区域和楼盘受到关注；"],
            ["meet legal, licensing and record-keeping duties, and handle disputes.", "履行法律、执照监管和档案保存义务，以及处理争议。"]
          ]
        }
      ]
    },
    {
      title: ["When we share information", "我们何时分享信息"],
      blocks: [
        {
          list: [
            ["Landlords, property managers, developers and other brokers, as needed for the homes you are interested in.", "房东、物业管理方、开发商和其他经纪公司：在处理您感兴趣的房源所需范围内。"],
            ["The affiliated companies named above, so that the right local team can help you.", "上文所列的关联公司：以便由合适的当地团队为您服务。"],
            ["Service providers that work for us, such as hosting, image delivery, email, messaging, customer records and AI model providers. They may use the information only to provide their service to us.", "为我们工作的服务商：例如网站托管、图片分发、邮件、短信、客户记录系统和 AI 模型服务商。它们只能为向我们提供服务之目的使用这些信息。"],
            ["Authorities and others, where the law requires it or where needed to protect people, rights or security.", "主管机关及其他方：在法律要求，或为保护人身、权利或安全所必需时。"],
            ["A buyer or successor, if we reorganize or transfer all or part of the business.", "受让方或承继方：在我们重组或转让全部或部分业务时。"]
          ]
        },
        ["We do not sell your personal information, and we do not share it for other companies’ targeted advertising. We do not share mobile numbers, or your consent to receive text messages, with third parties or affiliates for their own marketing.", "我们不出售您的个人信息，也不为其他公司的定向广告而分享您的个人信息。我们不会为第三方或关联公司自身的营销目的，向其分享您的手机号码或您同意接收短信的记录。"]
      ]
    },
    {
      title: ["Third-party services on the website", "网站使用的第三方服务"],
      blocks: [
        ["Your browser connects directly to some providers to load parts of the website. They receive your IP address and basic browser information and handle it under their own policies:", "为加载网站的部分内容，您的浏览器会直接连接到以下服务商。它们会收到您的 IP 地址和基本的浏览器信息，并按各自的政策处理："],
        {
          list: [
            ["Mapbox, for maps. Mapbox also collects map usage data.", "Mapbox：用于地图。Mapbox 还会收集地图使用数据。"],
            ["Google Fonts, for typefaces.", "Google Fonts：用于字体。"],
            ["Alibaba Cloud, which delivers our images.", "阿里云（Alibaba Cloud）：用于分发图片。"],
            ["YouTube, WeChat and WhatsApp, only if you open a video link or scan a QR code.", "YouTube、微信和 WhatsApp：仅在您打开视频链接或扫描二维码时。"]
          ]
        }
      ]
    },
    {
      title: ["Where information is processed", "信息在何处处理"],
      blocks: [
        ["We are based in the United States. Information may be processed in the United States and in other countries where our affiliates, staff or service providers work, which may include mainland China. Privacy laws there may differ from those where you live.", "我们设在美国。信息可能在美国，以及我们的关联公司、员工或服务商所在的其他国家和地区处理，其中可能包括中国大陆。当地的隐私法律可能与您居住地的不同。"]
      ]
    },
    {
      title: ["How long we keep information", "信息保存多久"],
      blocks: [
        ["We keep server records of page visits and approximate locations for 24 months, then delete them. We keep contact-click records for at least 12 months.", "页面访问的服务器记录和大致位置保存 24 个月，之后删除；联系方式点击记录至少保存 12 个月。"],
        ["We keep other personal information only as long as we need it for the purposes above, including the record-keeping periods that apply to real estate brokers and to employers. After that we delete it or remove what identifies you. Backup copies may take longer to expire.", "其他个人信息，我们仅在实现上述目的所需的期间内保存，其中包括适用于房地产经纪公司和雇主的档案保存期限。期满后，我们会删除信息或去除可识别您身份的内容；备份副本可能需要更长时间才会失效。"]
      ]
    },
    {
      title: ["Security", "安全"],
      blocks: [
        ["We use administrative, technical and physical safeguards designed to protect personal information, and limit access to people who need it. No system is completely secure. If a breach affects you, we will notify you as the law requires.", "我们采取管理、技术和物理方面的防护措施保护个人信息，并仅允许有需要的人员访问。任何系统都无法做到绝对安全。如发生影响您的信息泄露，我们会依法通知您。"]
      ]
    },
    {
      title: ["Your choices and rights", "您的选择与权利"],
      blocks: [
        {
          list: [
            ["Marketing emails: use the unsubscribe link in any email. We may still send messages about a service you asked for.", "营销邮件：点击任一邮件中的退订链接即可。与您所请求服务有关的邮件仍可能发送。"],
            ["Text messages: reply STOP. See our Messaging Policy.", "短信：回复 STOP 即可退订，详见《短信政策》。"],
            ["Location: change the permission in your browser settings.", "位置：在浏览器设置中更改权限。"]
          ]
        },
        ["Depending on where you live, including some U.S. states such as California and New Jersey, you may have the right to ask for access to, a copy of, or correction or deletion of your personal information, and to appeal if we refuse. To make a request, write to {email}. We will verify your identity before acting, and you may use an authorized agent. We will not treat you worse for using your rights. We may need to keep some records where the law requires it.", "视您的居住地而定（包括加利福尼亚州、新泽西州等美国部分州），您可能有权请求访问、获取副本、更正或删除您的个人信息，并在我们拒绝时提出申诉。请将请求发送至 {email}。我们会先核实您的身份再作处理，您也可以委托授权代理人提出。我们不会因您行使权利而给予不利对待。法律要求保存的记录，我们可能需要继续保存。"]
      ]
    },
    {
      title: ["Do Not Track", "“请勿追踪”信号"],
      blocks: [
        ["The website does not track you across other websites for advertising, so it does not respond differently to Do Not Track signals.", "本网站不会为广告目的跨网站追踪您，因此对“请勿追踪”（Do Not Track）信号不作不同处理。"]
      ]
    },
    {
      title: ["Children", "儿童"],
      blocks: [
        ["The website is not directed to children under 13, and we do not knowingly collect their personal information. If you believe a child has given us information, write to {email} and we will delete it.", "本网站不面向未满 13 周岁的儿童，我们不会在知情的情况下收集其个人信息。如您认为有儿童向我们提供了信息，请发送邮件至 {email}，我们会予以删除。"]
      ]
    },
    {
      title: ["Changes to this policy", "本政策的变更"],
      blocks: [
        ["We will post updates here and change the date at the top. If a change is significant, we will give clearer notice.", "我们会在本页公布更新，并修改页面顶部的日期。如有重大变更，我们会以更醒目的方式告知。"],
        LANGUAGE
      ]
    }
  ]
};

const COOKIES: LegalDoc = {
  description: ["What the USWOO website stores in your browser, and how to control it.", "USWOO 网站会在您的浏览器中保存什么，以及如何控制。"],
  intro: [
    ["This policy explains how the USWOO website uses cookies and similar technologies. It should be read together with our Privacy Policy.", "本政策说明 USWOO 网站如何使用 Cookie 及类似技术，请与《隐私政策》一并阅读。"],
    ENTITIES
  ],
  sections: [
    {
      title: ["What these technologies are", "什么是 Cookie 及类似技术"],
      blocks: [
        ["A cookie is a small text file that a website saves in your browser and that is sent back on later visits. Local storage is similar, but the information stays in your browser and is not sent automatically with each request.", "Cookie 是网站保存在您浏览器中的小型文本文件，会在之后访问时发回网站。本地存储（local storage）与之类似，但信息保留在浏览器中，不会随每次请求自动发送。"]
      ]
    },
    {
      title: ["What we use", "我们使用什么"],
      blocks: [
        ["The public website does not currently set its own cookies, and does not use advertising or analytics cookies. It saves a few preferences in local storage:", "公开网站目前不设置自己的 Cookie，也不使用广告或统计分析类 Cookie。它只在本地存储中保存几项偏好："],
        {
          list: [
            ["uswoo_region: the city you last viewed or chose, so that pages open in that city next time.", "uswoo_region：您上次浏览或选择的城市，以便下次打开页面时直接进入该城市。"],
            ["uswoo_region_at: the time uswoo_region was saved, so that it can expire after 3 days.", "uswoo_region_at：上一项的保存时间，用于 3 天后让它失效。"],
            ["uswoo_region_skip: if you close our suggestion to switch city, the suggested city and the time, so that we do not suggest it again for 3 days.", "uswoo_region_skip：您关闭“建议切换城市”的提示后，记录被建议的城市和时间，3 天内不再提示该城市。"],
            ["uswoo_region_geo: a note that we have already asked about your location, so that we do not ask again. It does not contain your location.", "uswoo_region_geo：记录我们已询问过位置权限，避免重复询问；其中不包含您的位置。"]
          ]
        },
        ["The first three expire on their own after 3 days without a new choice or visit to a city page. The last one has no expiry date and stays until you clear it.", "前三项在 3 天内没有新的选择或浏览城市页面后会自动失效；最后一项没有到期时间，会一直保留到您清除为止。"],
        ["We also keep records of page visits on our servers. They do not use cookies or local storage; our Privacy Policy explains them.", "我们还会在服务器上保存页面访问记录。这些记录不使用 Cookie 或本地存储，具体见《隐私政策》。"]
      ]
    },
    {
      title: ["What third parties use", "第三方使用什么"],
      blocks: [
        {
          list: [
            ["Mapbox: on pages with a map, Mapbox saves entries beginning with “mapbox.eventData” in local storage. They include a random identifier that Mapbox uses to measure map usage.", "Mapbox：在有地图的页面，Mapbox 会在本地存储中保存以“mapbox.eventData”开头的条目，其中包含用于统计地图使用量的随机标识。"],
            ["Google Fonts and Alibaba Cloud deliver fonts and images. They receive your IP address when these files load.", "Google Fonts 和阿里云分别提供字体和图片，加载这些文件时会收到您的 IP 地址。"],
            ["Websites you open from ours, such as YouTube, may set their own cookies once you are there.", "您从本网站打开的其他网站（例如 YouTube），可能在您进入后设置其自己的 Cookie。"]
          ]
        }
      ]
    },
    {
      title: ["How to control them", "如何控制"],
      blocks: [
        ["You can clear or block cookies and site data, including local storage, in your browser’s privacy settings. The website will still work, but it will not remember your city and may ask about your location again.", "您可以在浏览器的隐私设置中清除或阻止 Cookie 和网站数据（包括本地存储）。网站仍可正常使用，但不会记住您选择的城市，并可能再次询问位置权限。"]
      ]
    },
    {
      title: ["Changes to this policy", "本政策的变更"],
      blocks: [
        ["If we add analytics, advertising or other optional technologies, we will update this page first and ask for your consent where the law requires it.", "如我们增加统计分析、广告或其他非必要技术，会先更新本页，并在法律要求时征得您的同意。"],
        LANGUAGE
      ]
    }
  ]
};

const MESSAGING: LegalDoc = {
  description: ["How USWOO text messages work: consent, frequency, costs, and how to opt out.", "USWOO 短信的说明：同意、频率、费用以及如何退订。"],
  intro: [
    ["This Messaging Policy applies to text messages (SMS and MMS) sent by or for USWOO. It is part of our Terms of Service.", "本短信政策适用于由 USWOO 或代表 USWOO 发送的短信（SMS 和 MMS），是《服务条款》的组成部分。"],
    ENTITIES
  ],
  sections: [
    {
      title: ["What we send", "我们发送什么"],
      blocks: [
        {
          list: [
            ["replies to your enquiry;", "对您咨询的回复；"],
            ["tour and appointment confirmations and reminders;", "看房和预约的确认与提醒；"],
            ["updates about an application, lease or transaction;", "申请、租约或交易的进展；"],
            ["new listings and promotions, only if you have separately agreed to marketing texts.", "新房源和优惠活动，仅在您另行同意接收营销短信时发送。"]
          ]
        }
      ]
    },
    {
      title: ["Your consent", "您的同意"],
      blocks: [
        ["We text you when you give us your mobile number and ask us to contact you, or when you opt in to a messaging program. We send marketing texts only with the prior express written consent the law requires. Giving us your number in a contact form does not sign you up for marketing texts.", "当您提供手机号码并请我们与您联系，或主动加入短信服务时，我们会向您发送短信。营销短信仅在取得法律要求的事先明示书面同意后发送。仅在联系表单中填写号码，不代表您同意接收营销短信。"],
        ["Consent is not a condition of renting, buying or receiving any service. Please give us only a number that belongs to you, and tell us if it changes.", "同意接收短信不是租房、买房或获得任何服务的条件。请仅提供您本人的号码，号码变更时请告知我们。"]
      ]
    },
    {
      title: ["Frequency and cost", "频率与费用"],
      blocks: [
        ["Message frequency varies with your search and your requests. Message and data rates may apply. Please check your plan with your carrier.", "短信频率因您的找房进展和需求而异。可能产生短信费和流量费，请向您的运营商了解资费。"]
      ]
    },
    {
      title: ["How to stop", "如何退订"],
      blocks: [
        ["Reply STOP to any message at any time. We will send one message to confirm, and then no more from that program unless you opt in again. You can also ask us to stop in any other reasonable way, such as by writing to {email}. To rejoin, reply START.", "您可随时回复 STOP 退订。我们会发送一条确认短信，此后不再就该服务发送短信，除非您重新加入。您也可以用其他合理方式要求停止，例如发送邮件至 {email}。如需重新加入，请回复 START。"]
      ]
    },
    {
      title: ["How to get help", "如何获得帮助"],
      blocks: [["Reply HELP, write to {email} or call {phone}.", "请回复 HELP、发送邮件至 {email}，或致电 {phone}。"]]
    },
    {
      title: ["Your mobile information", "您的手机信息"],
      blocks: [
        ["We do not sell or rent mobile numbers. No mobile information, including text messaging opt-in data and consent, will be shared with third parties or affiliates for marketing or promotional purposes. We share it only with the providers and carriers that deliver our messages, and where the law requires it.", "我们不出售或出租手机号码。任何手机信息，包括短信订阅数据和同意记录，均不会为营销或推广目的分享给第三方或关联公司。我们仅向负责传送短信的服务商和运营商提供，或在法律要求时提供。"],
        ["We keep message content, delivery records and consent records to provide the service and show that we follow the law. Our Privacy Policy explains more.", "我们会保存短信内容、发送记录和同意记录，用于提供服务并证明合规。详见《隐私政策》。"]
      ]
    },
    {
      title: ["Delivery", "短信送达"],
      blocks: [
        ["Messages may be delayed or not delivered, and the service may not be available on every carrier. Carriers are not liable for delayed or undelivered messages. Do not use text messages for emergencies, and never text us Social Security, passport, bank or card numbers.", "短信可能延迟或未能送达，且并非所有运营商都支持。运营商对延迟或未送达的短信不承担责任。请勿通过短信处理紧急情况，也请勿以短信发送社会安全号码、护照、银行账户或银行卡号码。"]
      ]
    },
    {
      title: ["WeChat and WhatsApp", "微信与 WhatsApp"],
      blocks: [
        ["If you contact us on WeChat or WhatsApp, that platform’s own terms and privacy policy also apply. You can ask us to stop messaging you there, or block the account, at any time.", "如您通过微信或 WhatsApp 联系我们，还适用该平台自己的条款和隐私政策。您可以随时要求我们停止在该平台发送消息，或屏蔽该账号。"]
      ]
    },
    {
      title: ["Changes to this policy", "本政策的变更"],
      blocks: [
        ["We will post updates here and change the date at the top. If we change what you agreed to receive, we will ask for your consent again where the law requires it.", "我们会在本页公布更新，并修改页面顶部的日期。如您同意接收的内容发生变化，我们会在法律要求时重新征得您的同意。"],
        LANGUAGE
      ]
    }
  ]
};

/** 正文按网址取；名称在 legalLinks.ts */
export const LEGAL_DOCS: Record<LegalSlug, LegalDoc> = {
  "terms-of-service": TERMS,
  "privacy-policy": PRIVACY,
  "cookie-policy": COOKIES,
  "messaging-policy": MESSAGING
};
