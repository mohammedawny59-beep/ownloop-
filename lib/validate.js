export const categories=['SaaS','E-commerce','Website / Online Business','Mobile App','Digital Business'];
const email=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const str=(v,max=2000)=>typeof v==='string'?v.trim().slice(0,max):'';
const CAP=1000000000;
export function validate(type,b){
 const errors={},p={};
 const req=(k,label,max=200)=>{p[k]=str(b[k],max);if(!p[k])errors[k]=`${label} is required.`;};
 const mail=()=>{p.email=str(b.email,200).toLowerCase();if(!email.test(p.email))errors.email='Enter a valid email address.';};
 const cat=k=>{p[k]=str(b[k],100);if(!categories.includes(p[k]))errors[k]='Choose a category.';};
 // Bounded number: min..max, optional integer.
 const num=(k,label,{required=false,min=0,max=CAP,int=false}={})=>{
   if(b[k]===''||b[k]==null){if(required)errors[k]=`${label} is required.`;p[k]=null;return;}
   const n=Number(b[k]);
   if(!Number.isFinite(n)||n<min||n>max||(int&&!Number.isInteger(n))){errors[k]=`${label} must be ${int?'a whole number ':''}between ${min} and ${max}.`;p[k]=null;return;}
   p[k]=n;};
 if(type==='sell'){
   req('businessName','Business name');req('businessWebsite','Business website',500);
   try{new URL(p.businessWebsite.startsWith('http')?p.businessWebsite:'https://'+p.businessWebsite);}catch{errors.businessWebsite='Enter a valid website.';}
   cat('category');
   num('askingPrice','Asking price',{required:true,min:1});
   num('monthlyRevenue','Monthly revenue');num('monthlyProfit','Monthly profit');
   if(p.monthlyProfit!=null&&p.monthlyRevenue!=null&&p.monthlyProfit>p.monthlyRevenue)errors.monthlyProfit='Monthly profit cannot exceed monthly revenue.';
   req('description','Description',2000);req('sellerName','Seller name');mail();
   p.reasonForSelling=str(b.reasonForSelling,500);
   num('users','Users',{int:true});
   num('foundedYear','Founded year',{int:true,min:1900,max:new Date().getFullYear()});
   p.growthRate=str(b.growthRate,100);
   num('monthlyExpenses','Monthly expenses');
   num('weeklyHours','Weekly hours',{max:168});
   p.publicListing=b.publicListing===true||b.publicListing==='on';
   p.listingStatus=p.publicListing?'pending':'hidden';
 }
 else if(type==='buy'){req('name','Name');mail();cat('category');num('minBudget','Minimum budget',{required:true,min:1});num('maxBudget','Maximum budget',{required:true,min:1});if(p.minBudget!=null&&p.maxBudget!=null&&p.maxBudget<p.minBudget)errors.maxBudget='Maximum budget must be at least the minimum.';req('description','Description',2000);}
 else if(type==='partner'){req('name','Name');mail();p.website=str(b.website,500);req('partnershipType','Partnership type',100);num('investmentAmount','Investment amount');req('description','Description',2000);}
 else if(type==='contact'){req('name','Name');mail();p.listingSlug=str(b.listingSlug,200);if(!/^[a-z0-9-]+$/.test(p.listingSlug))errors.listingSlug='Invalid listing.';req('description','Message',2000);}
 else errors.type='Unknown form.';
 if(!b.consent)errors.consent='Please confirm you agree to be contacted about this submission.';
 return {errors,payload:p};
}
