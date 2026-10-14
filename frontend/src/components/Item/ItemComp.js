import './ItemComp.css'
function ItemComp(props){
    return(<div>
        <p> this is an item</p>
        <img src={props.src}/>
        <p>{props.name}</p>
        <p>{props.desc}</p>
    </div>)
}
export default ItemComp;