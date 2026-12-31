export const categories=['SaaS','E-commerce','Website / Online Business','Mobile App','Digital Business'];
const email=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const str=(v,max=2000)=>typeof v==='string'?v.trim().slice(0,max):'';
const num=v=>{const n=Number(v);return Number.isFinite(n)&&n>=0?n:null;};
export function validate(type,b){
 const errors={},p={};
 const req=(k,label,max=200)=>{p[k]=str(b[k],max);if(!p[k])errors[k]=`${label} is required.`;};
 const mail=()=>{p.email=str(b.email,200).toLowerCase();if(!email.test(p.email))errors.email='Enter a valid email address.';};
 const cat=k=>{p[k]=str(b[k],100);if(!categories.includes(p[k]))errors[k]='Choose a category.';};
 const money=(k,label,required=false)=>{if(b[k]===''||b[k]==null){if(required)errors[k]=`${label} is required.`;p[k]=null;return;}p[k]=num(b[k]);if(p[k]===null)errors[k]=`${label} must be a number of 0 or more.`;};
 if(type==='sell'){req('businessName','Business name');req('businessWebsite','Business website',500);try{new URL(p.businessWebsite.startsWith('http')?p.businessWebsite:'https://'+p.businessWebsite);}catch{errors.businessWebsite='Enter a valid website.';}cat('category');money('askingPrice','Asking price',true);money('monthlyRevenue','Monthly revenue');money('monthlyProfit','Monthly profit');req('description','Description',2000);req('sellerName','Seller name');mail();p.reasonForSelling=str(b.reasonForSelling,500);money('users','Users');money('foundedYear','Founded year');p.growthRate=str(b.growthRate,100);money('monthlyExpenses','Monthly expenses');money('weeklyHours','Weekly hours');p.publicListing=b.publicListing===true||b.publicListing==='on';p.listingStatus=p.publicListing?'pending':'hidden';}
 else if(type==='buy'){req('name','Name');mail();cat('category');money('minBudget','Minimum budget',true);money('maxBudget','Maximum budget',true);if(p.minBudget!=null&&p.maxBudget!=null&&p.maxBudget<p.minBudget)errors.maxBudget='Maximum budget must be at least the minimum.';req('description','Description',2000);}
 else if(type==='partner'){req('name','Name');mail();p.website=str(b.website,500);req('partnershipType','Partnership type',100);money('investmentAmount','Investment amount');req('description','Description',2000);}
 else errors.type='Unknown form.';
 if(!b.consent)errors.consent='Please confirm you agree to be contacted about this submission.';
 return {errors,payload:p};
}
